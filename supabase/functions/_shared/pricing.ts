export type CartLine = { id: string; qty: number }
export type OrderItem = { id: string; qty: number; unit_cents: number }
export type PricedOrder = {
  items: OrderItem[]
  subtotalCents: number
  discountCents: number
  totalCents: number
}

/** GTA VI Standard flash: R$ 225 until 00:00 on 15 Dec 2026, America/Sao_Paulo. */
export const GTA_STANDARD_FLASH = {
  productId: 'gta-6-standard',
  priceCents: 22_500,
  endsAtMs: Date.parse('2026-12-15T00:00:00-03:00'),
}

/** Overrides the catalog unit while the flash is open. Does not mutate the input map. */
export function applyFlashPrices(catalog: ReadonlyMap<string, number>, now = Date.now()): Map<string, number> {
  const next = new Map(catalog)
  const flash = GTA_STANDARD_FLASH
  if (now < flash.endsAtMs && next.has(flash.productId)) next.set(flash.productId, flash.priceCents)
  return next
}

/** Prices a cart from server-side catalog prices (cents). Client-sent prices are never used. */
export function computeOrder(
  lines: CartLine[],
  catalog: ReadonlyMap<string, number>,
  couponPct: number | null,
): PricedOrder {
  if (lines.length === 0) throw new Error('empty_cart')

  const qtyById = new Map<string, number>()
  for (const { id, qty } of lines) {
    if (!Number.isInteger(qty) || qty < 1) throw new Error('invalid_quantity')
    qtyById.set(id, (qtyById.get(id) ?? 0) + qty)
  }

  const items: OrderItem[] = []
  let subtotalCents = 0
  for (const [id, qty] of qtyById) {
    const unit = catalog.get(id)
    if (unit === undefined) throw new Error('unknown_product')
    items.push({ id, qty, unit_cents: unit })
    subtotalCents += unit * qty
  }

  const discountCents = couponPct ? Math.round((subtotalCents * couponPct) / 100) : 0
  return { items, subtotalCents, discountCents, totalCents: subtotalCents - discountCents }
}
