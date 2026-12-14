import { z } from 'npm:zod@3'
import { admin } from '../_shared/admin.ts'
import { AscentError, createPixCharge } from '../_shared/ascent.ts'
import { corsHeaders, json } from '../_shared/cors.ts'
import { applyFlashPrices, computeOrder } from '../_shared/pricing.ts'

const MAX_CHARGE_CENTS = 100_000
const PIX_TTL_SECONDS = 1800

const Body = z.object({
  items: z.array(z.object({ id: z.string().min(1).max(60), qty: z.number().int().min(1).max(50) })).min(1).max(30),
  coupon: z.string().trim().max(40).optional(),
  phone: z.string().transform((v) => v.replace(/\D/g, '')).pipe(z.string().regex(/^\d{10,13}$/)),
  name: z.string().trim().min(1).max(120).optional(),
  email: z.string().trim().email().max(200).optional(),
})

async function currentUserId(req: Request): Promise<string | null> {
  const token = req.headers.get('Authorization')?.replace(/^Bearer\s+/i, '')
  if (!token) return null
  const { data } = await admin.auth.getUser(token)
  return data.user?.id ?? null
}

Deno.serve(async (req) => {
  if (req.method === 'OPTIONS') return new Response('ok', { headers: corsHeaders })
  if (req.method !== 'POST') return json({ error: 'method_not_allowed' }, 405)

  const parsed = Body.safeParse(await req.json().catch(() => null))
  if (!parsed.success) return json({ error: 'invalid_request', issues: parsed.error.issues.map((i) => i.path.join('.')) }, 400)
  const { items, coupon, phone, name, email } = parsed.data

  const [catalogRes, couponRes, userId] = await Promise.all([
    admin.from('catalog_prices').select('product_id, price_cents').in('product_id', items.map((i) => i.id)),
    coupon ? admin.from('coupons').select('pct').eq('code', coupon.toUpperCase()).maybeSingle() : Promise.resolve({ data: null, error: null }),
    currentUserId(req),
  ])
  if (catalogRes.error || couponRes.error) {
    console.error('create-charge: lookup failed', catalogRes.error?.message, couponRes.error?.message)
    return json({ error: 'internal_error' }, 500)
  }
  if (coupon && !couponRes.data) return json({ error: 'invalid_coupon' }, 400)

  const catalog = applyFlashPrices(new Map(catalogRes.data.map((r) => [r.product_id, r.price_cents])))
  let priced
  try {
    priced = computeOrder(items, catalog, couponRes.data?.pct ?? null)
  } catch (e) {
    return json({ error: e instanceof Error ? e.message : 'invalid_request' }, 400)
  }
  if (priced.totalCents > MAX_CHARGE_CENTS) return json({ error: 'amount_too_high', maxCents: MAX_CHARGE_CENTS }, 422)

  const orderId = crypto.randomUUID()
  const accessToken = Array.from(crypto.getRandomValues(new Uint8Array(32)), (b) => b.toString(16).padStart(2, '0')).join('')

  const { error: insertError } = await admin.from('orders').insert({
    id: orderId,
    payment_id: `pending:${orderId}`,
    user_id: userId,
    customer_name: name ?? 'Convidado',
    customer_email: email ?? null,
    customer_phone: phone,
    items: priced.items,
    coupon: coupon?.toUpperCase() ?? null,
    amount_cents: priced.totalCents,
    status: 'pending',
    provider: 'ascent',
    access_token: accessToken,
  })
  if (insertError) {
    console.error('create-charge: order insert failed', orderId, insertError.message)
    return json({ error: 'internal_error' }, 500)
  }

  try {
    const charge = await createPixCharge({
      amountCents: priced.totalCents,
      externalId: orderId,
      description: 'Pedido Flow',
      expiresInSeconds: PIX_TTL_SECONDS,
    })
    if (!charge.pix) throw new Error('ASCENT returned no pix payload')

    const { error: updateError } = await admin
      .from('orders')
      .update({ payment_id: charge.id, checkout_url: charge.checkout_url })
      .eq('id', orderId)
    if (updateError) throw updateError

    return json({
      orderId,
      accessToken,
      amountCents: priced.totalCents,
      discountCents: priced.discountCents,
      expiresAt: charge.expires_at,
      pix: charge.pix,
    }, 201)
  } catch (e) {
    console.error('create-charge: charge failed', orderId, e instanceof AscentError ? `${e.status} ${e.code}` : e)
    await admin.from('orders').delete().eq('id', orderId)
    const status = e instanceof AscentError && e.status === 429 ? 429 : 502
    return json({ error: 'payment_provider_error' }, status)
  }
})
