import { test, describe, before, after } from 'node:test'
import assert from 'node:assert/strict'
import crypto from 'node:crypto'
import { createAppServer, otpStore } from '../server.mjs'

let server
let baseUrl

function seedOtp(email, otp, overrides = {}) {
  const otpHash = crypto.createHash('sha256').update(`${email}:${otp}:airiq_otp`).digest('hex')
  otpStore.set(email, {
    otpHash,
    expiresAt: Date.now() + 10 * 60 * 1000,
    sentAt: Date.now(),
    attempts: 0,
    ...overrides,
  })
}

describe('AirIQ Production Server & OTP Security Integration Tests', () => {
  before(async () => {
    server = createAppServer()
    await new Promise((resolve) => server.listen(0, '127.0.0.1', resolve))
    const addr = server.address()
    baseUrl = `http://127.0.0.1:${addr.port}`
  })

  after(async () => {
    otpStore.clear()
    await new Promise((resolve) => server.close(resolve))
  })

  test('enforces HTTP security headers and blocks path traversal & malformed URLs', async () => {
    const traversalRes = await fetch(`${baseUrl}/..%2Fpackage.json`)
    assert.equal(traversalRes.status, 403)
    assert.equal(traversalRes.headers.get('x-content-type-options'), 'nosniff')
    assert.equal(traversalRes.headers.get('x-frame-options'), 'DENY')
    assert.equal(traversalRes.headers.get('referrer-policy'), 'strict-origin-when-cross-origin')

    const malformedRes = await fetch(`${baseUrl}/%E0%A4%A`)
    assert.equal(malformedRes.status, 400)
  })

  test('POST /api/auth/send-otp validates input emails cleanly', async () => {
    const invalidRes = await fetch(`${baseUrl}/api/auth/send-otp`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ email: 'not-an-email' }),
    })
    assert.equal(invalidRes.status, 400)
    const body = await invalidRes.json()
    assert.ok(body.error)
  })

  test('POST /api/auth/verify-otp verifies valid OTP once and rejects replays, expiry, and brute-force attempts', async () => {
    const email = 'security-test@airiq.org'

    // 1. Valid OTP succeeds once
    seedOtp(email, '482913')
    const okRes = await fetch(`${baseUrl}/api/auth/verify-otp`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ email, otp: '482913' }),
    })
    assert.equal(okRes.status, 200)
    const okBody = await okRes.json()
    assert.equal(okBody.verified, true)

    // 2. Single-use replay fails
    const replayRes = await fetch(`${baseUrl}/api/auth/verify-otp`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ email, otp: '482913' }),
    })
    assert.equal(replayRes.status, 400)

    // 3. Expired OTP fails and is cleared
    seedOtp(email, '111222', { expiresAt: Date.now() - 1000 })
    const expiredRes = await fetch(`${baseUrl}/api/auth/verify-otp`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ email, otp: '111222' }),
    })
    assert.equal(expiredRes.status, 400)

    // 4. Max attempts lockout
    seedOtp(email, '999888', { attempts: 5 })
    const lockedRes = await fetch(`${baseUrl}/api/auth/verify-otp`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ email, otp: '999888' }),
    })
    assert.equal(lockedRes.status, 429)
  })
})
