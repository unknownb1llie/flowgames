const BASE_URL = 'https://onlyascent.com/api/v1'

export type AscentCharge = {
  id: string
  status: 'pending' | 'paid' | 'expired' | 'canceled'
  amount_cents: number
  expires_at: string | null
  checkout_url: string
  pix: { qr_code: string; copy_paste: string } | null
}

export class AscentError extends Error {
  constructor(public status: number, public code: string, message: string) {
    super(message)
  }
}

export async function createPixCharge(input: {
  amountCents: number
  externalId: string
  description: string
  expiresInSeconds: number
}): Promise<AscentCharge> {
  const apiKey = Deno.env.get('ASCENT_API_KEY')
  if (!apiKey) throw new Error('Missing ASCENT_API_KEY')

  const res = await fetch(`${BASE_URL}/charges`, {
    method: 'POST',
    headers: {
      Authorization: `Bearer ${apiKey}`,
      'Content-Type': 'application/json',
      'Idempotency-Key': input.externalId,
    },
    body: JSON.stringify({
      amount_cents: input.amountCents,
      method: 'pix',
      description: input.description,
      external_id: input.externalId,
      expires_in: input.expiresInSeconds,
    }),
  })
  const body = await res.json().catch(() => null)
  if (!res.ok) {
    throw new AscentError(res.status, body?.error?.code ?? 'unknown', body?.error?.message ?? 'ASCENT request failed')
  }
  return body as AscentCharge
}
