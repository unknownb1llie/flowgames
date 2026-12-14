import { z } from 'npm:zod@3'
import { admin } from '../_shared/admin.ts'
import { corsHeaders, json } from '../_shared/cors.ts'
import { timingSafeEqual } from '../_shared/signature.ts'

const Body = z.object({ orderId: z.string().uuid(), accessToken: z.string().length(64) })

Deno.serve(async (req) => {
  if (req.method === 'OPTIONS') return new Response('ok', { headers: corsHeaders })
  if (req.method !== 'POST') return json({ error: 'method_not_allowed' }, 405)

  const parsed = Body.safeParse(await req.json().catch(() => null))
  if (!parsed.success) return json({ error: 'invalid_request' }, 400)
  const { orderId, accessToken } = parsed.data

  const { data: order, error } = await admin
    .from('orders')
    .select('id, status, access_token, paid_at')
    .eq('id', orderId)
    .maybeSingle()
  if (error) {
    console.error('order-status: lookup failed', orderId, error.message)
    return json({ error: 'internal_error' }, 500)
  }
  if (!order || !timingSafeEqual(order.access_token, accessToken)) return json({ error: 'not_found' }, 404)

  let codes: { productId: string; code: string }[] = []
  if (order.status === 'fulfilled') {
    const { data, error: codesError } = await admin
      .from('product_codes')
      .select('product_id, code')
      .eq('order_id', orderId)
      .eq('status', 'delivered')
    if (codesError) {
      console.error('order-status: codes lookup failed', orderId, codesError.message)
      return json({ error: 'internal_error' }, 500)
    }
    codes = data.map((c) => ({ productId: c.product_id, code: c.code }))
  }
  return json({ status: order.status, paidAt: order.paid_at, codes })
})
