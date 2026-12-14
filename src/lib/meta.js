const PIXEL_ID = '1575680634095179'
const PAID = new Set(['paid', 'awaiting_stock', 'fulfilled'])
const recent = new Map()
const purchases = new Set()
let lastPagePath = null

function fbq(event, params, options) {
  if (typeof window.fbq !== 'function') return
  if (options) window.fbq('track', event, params, options)
  else if (params) window.fbq('track', event, params)
  else window.fbq('track', event)
}

function once(key, fn) {
  const now = Date.now()
  if (now - (recent.get(key) || 0) < 1200) return
  recent.set(key, now)
  fn()
}

function money(value) {
  return Math.round(Number(value) * 100) / 100
}

function linesOf(items) {
  return items.map((it) => it.p
    ? { id: it.p.id, name: it.p.name, qty: it.qty }
    : { id: it.id, name: it.name, qty: it.qty })
}

function cartFields(items, value) {
  const lines = linesOf(items)
  const contentIds = lines.flatMap((line) => Array.from({ length: line.qty }, () => line.id))
  const names = [...new Set(lines.map((line) => line.name))]
  return {
    content_ids: contentIds,
    content_name: names.length === 1 ? names[0] : names.join(', '),
    content_type: 'product',
    value: money(value),
    currency: 'BRL',
    num_items: lines.reduce((sum, line) => sum + line.qty, 0),
  }
}

/** First view is already sent by the snippet in index.html. Later route changes need their own PageView. */
export function trackPageView(pathname) {
  if (lastPagePath === pathname) return
  const first = lastPagePath === null
  lastPagePath = pathname
  if (first) return
  fbq('PageView')
}

export function trackViewContent(product) {
  if (!product) return
  once(`vc:${product.id}`, () => {
    fbq('ViewContent', {
      content_ids: [product.id],
      content_name: product.name,
      content_type: 'product',
      value: money(product.price),
      currency: 'BRL',
    })
  })
}

export function trackAddToCart(product) {
  if (!product) return
  fbq('AddToCart', {
    content_ids: [product.id],
    content_name: product.name,
    content_type: 'product',
    value: money(product.price),
    currency: 'BRL',
  })
}

export function trackInitiateCheckout(items, total) {
  if (!items.length) return
  once('ic', () => {
    const { num_items, ...fields } = cartFields(items, total)
    fbq('InitiateCheckout', { ...fields, num_items })
  })
}

/** Only after the provider confirms the payment. eventID is the order id, so a reload cannot count twice. */
export function trackPurchase(order, items) {
  if (!order?.orderId || !PAID.has(order.status) || !items?.length) return
  if (!Number.isInteger(order.amountCents)) return
  const key = `flow-purchase:${order.orderId}`
  try {
    if (sessionStorage.getItem(key) === '1') return
  } catch { /* private mode: the in-memory set still blocks this tab */ }
  if (purchases.has(order.orderId)) return
  purchases.add(order.orderId)
  try { sessionStorage.setItem(key, '1') } catch { /* ignore */ }
  fbq('Purchase', cartFields(items, order.amountCents / 100), { eventID: order.orderId })
}

export { PIXEL_ID }
