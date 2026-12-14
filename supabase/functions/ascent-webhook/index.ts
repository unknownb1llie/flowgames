import { z } from 'npm:zod@3'
import { admin } from '../_shared/admin.ts'
import { verifyAscentSignature } from '../_shared/signature.ts'

const Event = z.object({
  id: z.string().min(1),
  type: z.string().min(1),
  data: z.object({
    object: z.object({ id: z.string().min(1), amount_cents: z.number().int().optional() }).passthrough(),
  }),
})

const reply = (status: number, body: Record<string, unknown> = {}) =>
  new Response(JSON.stringify(body), { status, headers: { 'Content-Type': 'application/json' } })

Deno.serve(async (req) => {
  if (req.method !== 'POST') return reply(405)

  const secret = Deno.env.get('ASCENT_WEBHOOK_SECRET')
  if (!secret) {
    console.error('ascent-webhook: ASCENT_WEBHOOK_SECRET is not set')
    return reply(500)
  }

  const raw = await req.text()
  const valid = await verifyAscentSignature(raw, req.headers.get('Ascent-Signature'), secret, Math.floor(Date.now() / 1000))
  if (!valid) return reply(401, { error: 'invalid_signature' })

  let parsed
  try {
    parsed = Event.safeParse(JSON.parse(raw))
  } catch {
    return reply(400, { error: 'invalid_json' })
  }
  if (!parsed.success) return reply(400, { error: 'invalid_event' })
  const event = parsed.data

  // Idempotency: the event id is unique. A redelivery is acknowledged and never reprocessed.
  const { error: dedupeError } = await admin.from('webhook_events').insert({ id: event.id, type: event.type })
  if (dedupeError?.code === '23505') return reply(200, { duplicate: true })
  if (dedupeError) {
    console.error('ascent-webhook: dedupe insert failed', event.id, dedupeError.message)
    return reply(500)
  }

  try {
    if (event.type === 'charge.paid') await handleChargePaid(event.id, event.data.object)
    return reply(200)
  } catch (e) {
    console.error('ascent-webhook: processing failed', event.id, e)
    // Release the event so ASCENT's retry is processed instead of swallowed as a duplicate.
    await admin.from('webhook_events').delete().eq('id', event.id)
    return reply(500)
  }
})

async function handleChargePaid(eventId: string, charge: { id: string; amount_cents?: number }) {
  const { data: order, error } = await admin
    .from('orders')
    .select('id, amount_cents, status')
    .eq('payment_id', charge.id)
    .maybeSingle()
  if (error) throw error
  if (!order) throw new Error(`no order for charge ${charge.id}`)

  // The server is the source of truth for the amount: never fulfill a mismatched payment.
  if (charge.amount_cents !== order.amount_cents) {
    console.error('ascent-webhook: amount mismatch, not fulfilling', eventId, order.id, charge.amount_cents, order.amount_cents)
    return
  }

  const { error: paidError } = await admin
    .from('orders')
    .update({ status: 'paid', paid_at: new Date().toISOString() })
    .eq('id', order.id)
    .eq('status', 'pending')
  if (paidError) throw paidError

  const { error: fulfillError } = await admin.rpc('fulfill_order', { p_order_id: order.id })
  if (fulfillError) throw fulfillError
}
