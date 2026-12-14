import { test } from 'node:test'
import assert from 'node:assert/strict'
import { applyFlashPrices, computeOrder, GTA_STANDARD_FLASH } from './pricing.ts'

const catalog = new Map([['a', 1791], ['b', 27900]])

test('sums lines using server prices only', () => {
  const r = computeOrder([{ id: 'a', qty: 2 }, { id: 'b', qty: 1 }], catalog, null)
  assert.equal(r.subtotalCents, 31482)
  assert.equal(r.discountCents, 0)
  assert.equal(r.totalCents, 31482)
  assert.deepEqual(r.items, [
    { id: 'a', qty: 2, unit_cents: 1791 },
    { id: 'b', qty: 1, unit_cents: 27900 },
  ])
})
test('merges duplicate lines', () => {
  const r = computeOrder([{ id: 'a', qty: 1 }, { id: 'a', qty: 2 }], catalog, null)
  assert.deepEqual(r.items, [{ id: 'a', qty: 3, unit_cents: 1791 }])
})
test('applies coupon percentage rounded to integer cents', () => {
  const r = computeOrder([{ id: 'a', qty: 1 }], catalog, 20)
  assert.equal(r.discountCents, 358)
  assert.equal(r.totalCents, 1433)
})
test('throws on unknown product', () => {
  assert.throws(() => computeOrder([{ id: 'zzz', qty: 1 }], catalog, null), /unknown_product/)
})
test('charges GTA VI Standard at 22500 until the flash deadline', () => {
  const catalog = new Map([['gta-6-standard', 27900]])
  const during = applyFlashPrices(catalog, GTA_STANDARD_FLASH.endsAtMs - 1)
  assert.equal(during.get('gta-6-standard'), 22500)
  const after = applyFlashPrices(catalog, GTA_STANDARD_FLASH.endsAtMs)
  assert.equal(after.get('gta-6-standard'), 27900)
  assert.equal(catalog.get('gta-6-standard'), 27900)
})
test('throws on empty cart and bad quantity', () => {
  assert.throws(() => computeOrder([], catalog, null), /empty_cart/)
  assert.throws(() => computeOrder([{ id: 'a', qty: 0 }], catalog, null), /invalid_quantity/)
  assert.throws(() => computeOrder([{ id: 'a', qty: 1.5 }], catalog, null), /invalid_quantity/)
})
