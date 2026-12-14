import { test } from 'node:test'
import assert from 'node:assert/strict'
import { createHmac } from 'node:crypto'
import { verifyAscentSignature } from './signature.ts'

const secret = 'whsec_test'
const body = '{"id":"evt_1","type":"charge.paid"}'
const now = 1_800_000_000
const sign = (t: number, b = body, s = secret) =>
  `t=${t},v1=${createHmac('sha256', s).update(`${t}.${b}`).digest('hex')}`

test('accepts a valid signature', async () => {
  assert.equal(await verifyAscentSignature(body, sign(now), secret, now), true)
})
test('rejects a tampered body', async () => {
  assert.equal(await verifyAscentSignature(body + ' ', sign(now), secret, now), false)
})
test('rejects a wrong secret', async () => {
  assert.equal(await verifyAscentSignature(body, sign(now, body, 'other'), secret, now), false)
})
test('rejects a timestamp older than 300s', async () => {
  assert.equal(await verifyAscentSignature(body, sign(now - 301), secret, now), false)
})
test('rejects a timestamp too far in the future', async () => {
  assert.equal(await verifyAscentSignature(body, sign(now + 301), secret, now), false)
})
test('rejects missing or malformed headers', async () => {
  assert.equal(await verifyAscentSignature(body, null, secret, now), false)
  assert.equal(await verifyAscentSignature(body, 'garbage', secret, now), false)
  assert.equal(await verifyAscentSignature(body, `t=${now},v1=zz`, secret, now), false)
})
