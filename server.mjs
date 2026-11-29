// ─────────────────────────────────────────────────────────────
// AirIQ – Standalone Node.js Production Server + SMTP OTP API
// Used when deploying as a Render Web Service (Node.js runtime).
// ─────────────────────────────────────────────────────────────

import http from 'node:http'
import fs from 'node:fs'
import path from 'node:path'
import crypto from 'node:crypto'
import dns from 'node:dns'
import { fileURLToPath } from 'node:url'
import nodemailer from 'nodemailer'

// Force IPv4 DNS resolution first (cloud containers like Render often lack IPv6 routing)
dns.setDefaultResultOrder('ipv4first')

const __dirname = path.dirname(fileURLToPath(import.meta.url))
const DIST_DIR = path.join(__dirname, 'dist')
const PORT = parseInt(process.env.PORT || '10000', 10)

// Load local .env file if present (Render injects env vars directly)
function loadLocalEnv() {
  const envPath = path.join(__dirname, '.env')
  if (!fs.existsSync(envPath)) return
  const lines = fs.readFileSync(envPath, 'utf8').split(/\r?\n/)
  for (const line of lines) {
    const trimmed = line.trim()
    if (!trimmed || trimmed.startsWith('#')) continue
    const eqIdx = trimmed.indexOf('=')
    if (eqIdx <= 0) continue
    const key = trimmed.slice(0, eqIdx).trim()
    let val = trimmed.slice(eqIdx + 1).trim()
    if ((val.startsWith('"') && val.endsWith('"')) || (val.startsWith("'") && val.endsWith("'"))) {
      val = val.slice(1, -1)
    }
    if (!(key in process.env)) {
      process.env[key] = val
    }
  }
}
loadLocalEnv()

// In-memory OTP store: email -> { otpHash, expiresAt, sentAt, attempts }
const otpStore = new Map()
const OTP_TTL_MS = 10 * 60 * 1000 // 10 minutes
const OTP_COOLDOWN_MS = 60 * 1000 // 60 seconds
const MAX_OTP_ATTEMPTS = 5
const MAX_OTP_STORE_SIZE = 1000

const SECURITY_HEADERS = {
  'X-Content-Type-Options': 'nosniff',
  'X-Frame-Options': 'DENY',
  'Referrer-Policy': 'strict-origin-when-cross-origin',
  'Permissions-Policy': 'camera=(), microphone=(), geolocation=(self)',
  'Cross-Origin-Opener-Policy': 'same-origin-allow-popups',
}

function hashOtp(email, otp) {
  return crypto.createHash('sha256').update(`${email}:${otp}:airiq_otp`).digest('hex')
}

function verifyOtpHash(email, otp, expectedHex) {
  const actualBuf = Buffer.from(hashOtp(email, otp), 'hex')
  const expectedBuf = Buffer.from(expectedHex, 'hex')
  if (actualBuf.length !== expectedBuf.length) return false
  return crypto.timingSafeEqual(actualBuf, expectedBuf)
}

function pruneExpiredOtps() {
  const now = Date.now()
  for (const [key, record] of otpStore.entries()) {
    if (now > record.expiresAt) {
      otpStore.delete(key)
    }
  }
  while (otpStore.size >= MAX_OTP_STORE_SIZE) {
    const oldestKey = otpStore.keys().next().value
    if (!oldestKey) break
    otpStore.delete(oldestKey)
  }
}

function buildOtpEmailHtml(otp) {
  return `
    <div style="font-family:Inter,Arial,sans-serif;max-width:480px;margin:0 auto;padding:24px;background:#f8fafc;border-radius:16px;border:1px solid #e2e8f0;">
      <div style="font-size:12px;font-weight:700;color:#0891b2;text-transform:uppercase;letter-spacing:0.08em;">AirIQ CleanAir Security</div>
      <h2 style="margin:8px 0 12px;color:#0f172a;font-size:20px;">Password Reset Verification Code</h2>
      <p style="color:#475569;font-size:14px;line-height:1.5;">Use this 6-digit one-time passcode to reset your AirIQ password:</p>
      <div style="margin:20px 0;padding:16px;background:#ffffff;border:1px solid #cbd5e1;border-radius:12px;text-align:center;font-size:28px;font-weight:800;letter-spacing:6px;color:#0f172a;">
        ${otp}
      </div>
      <p style="color:#64748b;font-size:12px;line-height:1.5;">This code expires in <strong>10 minutes</strong>. If you didn't request this, you can safely ignore this email.</p>
    </div>
  `
}

function readJsonBody(req) {
  return new Promise((resolve, reject) => {
    let raw = ''
    let settled = false
    req.on('data', (chunk) => {
      if (settled) return
      raw += chunk
      if (raw.length > 64 * 1024) {
        settled = true
        reject(new Error('Request body too large'))
        req.destroy()
      }
    })
    req.on('end', () => {
      if (settled) return
      try {
        resolve(raw ? JSON.parse(raw) : {})
      } catch {
        reject(new Error('Invalid JSON payload'))
      }
    })
    req.on('error', (err) => {
      if (!settled) reject(err)
    })
  })
}

function sendJson(res, status, data) {
  res.writeHead(status, {
    ...SECURITY_HEADERS,
    'Content-Type': 'application/json; charset=utf-8',
    'Cache-Control': 'no-store',
  })
  res.end(JSON.stringify(data))
}

function sendText(res, status, body) {
  res.writeHead(status, {
    ...SECURITY_HEADERS,
    'Content-Type': 'text/plain; charset=utf-8',
  })
  res.end(body)
}

function createSmtpTransporter(overridePort, overrideSecure) {
  const user = process.env.SMTP_USER
  const pass = (process.env.SMTP_PASS || '').replace(/\s+/g, '')
  if (!user || !pass) {
    return null
  }
  const host = process.env.SMTP_HOST || 'smtp.gmail.com'
  const port = overridePort ?? parseInt(process.env.SMTP_PORT || '465', 10)
  const secure =
    overrideSecure ?? (process.env.SMTP_SECURE ? process.env.SMTP_SECURE === 'true' : port === 465)

  return nodemailer.createTransport({
    host,
    port,
    secure,
    family: 4,
    requireTLS: !secure,
    connectionTimeout: 10000,
    greetingTimeout: 10000,
    socketTimeout: 12000,
    auth: { user, pass },
  })
}

async function sendViaBrevo(toEmail, otp) {
  const apiKey = process.env.BREVO_API_KEY
  if (!apiKey) return false

  const senderEmail = process.env.SMTP_USER || 'riyanshi.verma.5356@gmail.com'
  const res = await fetch('https://api.brevo.com/v3/smtp/email', {
    method: 'POST',
    signal: AbortSignal.timeout(12000),
    headers: {
      'accept': 'application/json',
      'content-type': 'application/json',
      'api-key': apiKey,
    },
    body: JSON.stringify({
      sender: { name: 'AirIQ CleanAir', email: senderEmail },
      to: [{ email: toEmail }],
      subject: `${otp} is your AirIQ password reset code`,
      htmlContent: buildOtpEmailHtml(otp),
    }),
  })
  if (!res.ok) {
    const errText = await res.text().catch(() => '')
    throw new Error(`Brevo API error (${res.status}): ${errText}`)
  }
  return true
}

async function sendViaWebhook(toEmail, otp) {
  const webhookUrl = process.env.SMTP_WEBHOOK_URL
  if (!webhookUrl) return false

  const parsed = new URL(webhookUrl)
  if (parsed.protocol !== 'https:') {
    throw new Error('SMTP_WEBHOOK_URL must use HTTPS')
  }

  const res = await fetch(webhookUrl, {
    method: 'POST',
    signal: AbortSignal.timeout(12000),
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({
      to: toEmail,
      subject: `${otp} is your AirIQ password reset code`,
      otp,
    }),
  })
  if (!res.ok) {
    throw new Error(`Email webhook failed (${res.status})`)
  }
  return true
}

async function handleSendOtp(req, res) {
  try {
    const body = await readJsonBody(req)
    const email = String(body.email || '').toLowerCase().trim()
    if (!email || email.length > 254 || !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) {
      return sendJson(res, 400, { error: 'Please enter a valid email address.' })
    }

    pruneExpiredOtps()
    const existing = otpStore.get(email)
    if (existing && Date.now() - existing.sentAt < OTP_COOLDOWN_MS) {
      const waitSec = Math.ceil((OTP_COOLDOWN_MS - (Date.now() - existing.sentAt)) / 1000)
      return sendJson(res, 429, { error: `Please wait ${waitSec}s before requesting another OTP.` })
    }

    const otp = String(crypto.randomInt(100000, 1000000))
    otpStore.set(email, {
      otpHash: hashOtp(email, otp),
      expiresAt: Date.now() + OTP_TTL_MS,
      sentAt: Date.now(),
      attempts: 0,
    })

    // 1. Prefer HTTPS email APIs (works on Render Free tier where SMTP ports 465/587 are blocked)
    if (await sendViaBrevo(email, otp)) {
      return sendJson(res, 200, { ok: true, message: '6-digit OTP sent to your email.' })
    }
    if (await sendViaWebhook(email, otp)) {
      return sendJson(res, 200, { ok: true, message: '6-digit OTP sent to your email.' })
    }

    // 2. Fallback to direct SMTP (works locally and on paid hosts)
    const transporter = createSmtpTransporter()
    if (!transporter) {
      otpStore.delete(email)
      return sendJson(res, 503, {
        error: 'Email service is not configured (set BREVO_API_KEY, SMTP_WEBHOOK_URL, or SMTP_USER/SMTP_PASS).',
      })
    }

    const fromAddress = process.env.SMTP_FROM || `AirIQ <${process.env.SMTP_USER}>`
    const mailOptions = {
      from: fromAddress,
      to: email,
      subject: `${otp} is your AirIQ password reset code`,
      text: `Your AirIQ verification code is ${otp}. It expires in 10 minutes. If you did not request a password reset, you can safely ignore this email.`,
      html: buildOtpEmailHtml(otp),
    }

    try {
      await transporter.sendMail(mailOptions)
    } catch (primaryErr) {
      const configuredPort = parseInt(process.env.SMTP_PORT || '465', 10)
      const isConnErr = ['ETIMEDOUT', 'ESOCKET', 'ECONNREFUSED', 'ENETUNREACH'].includes(primaryErr?.code)
      if (isConnErr && configuredPort === 465) {
        // Fallback to port 587 STARTTLS if port 465 is blocked/timed out
        const fallbackTransporter = createSmtpTransporter(587, false)
        await fallbackTransporter.sendMail(mailOptions)
      } else {
        throw primaryErr
      }
    }

    return sendJson(res, 200, { ok: true, message: '6-digit OTP sent to your email.' })
  } catch (err) {
    console.error('[AirIQ SMTP Error]', err)
    const isBlocked = ['ETIMEDOUT', 'ESOCKET', 'ECONNREFUSED', 'ENETUNREACH'].includes(err?.code)
    return sendJson(res, 500, {
      error: isBlocked
        ? 'Email server connection timed out. Note: Render Free tier may block outbound SMTP ports (465/587). Use Direct Demo Login or an HTTPS email API.'
        : 'Failed to send OTP email. Check SMTP credentials and try again.',
    })
  }
}

async function handleVerifyOtp(req, res) {
  try {
    const body = await readJsonBody(req)
    const email = String(body.email || '').toLowerCase().trim()
    const otp = String(body.otp || '').trim()

    if (!email || !/^\d{6}$/.test(otp)) {
      return sendJson(res, 400, { error: 'Please provide a valid email and 6-digit OTP.' })
    }

    const record = otpStore.get(email)
    if (!record) {
      return sendJson(res, 400, { error: 'No active OTP found for this email. Please request a new code.' })
    }

    if (Date.now() > record.expiresAt) {
      otpStore.delete(email)
      return sendJson(res, 400, { error: 'This OTP has expired. Please request a new code.' })
    }

    if (record.attempts >= MAX_OTP_ATTEMPTS) {
      otpStore.delete(email)
      return sendJson(res, 429, { error: 'Too many failed attempts. Please request a new OTP.' })
    }

    record.attempts += 1
    if (!verifyOtpHash(email, otp, record.otpHash)) {
      return sendJson(res, 400, { error: 'Incorrect OTP code. Please check your inbox and try again.' })
    }

    otpStore.delete(email)
    return sendJson(res, 200, { ok: true, verified: true })
  } catch (err) {
    console.error('[AirIQ Verify OTP Error]', err)
    return sendJson(res, 400, { error: 'Invalid verification request.' })
  }
}

const MIME_TYPES = {
  '.html': 'text/html; charset=utf-8',
  '.js': 'application/javascript; charset=utf-8',
  '.css': 'text/css; charset=utf-8',
  '.json': 'application/json',
  '.png': 'image/png',
  '.jpg': 'image/jpeg',
  '.jpeg': 'image/jpeg',
  '.gif': 'image/gif',
  '.svg': 'image/svg+xml',
  '.ico': 'image/x-icon',
  '.woff': 'font/woff',
  '.woff2': 'font/woff2',
  '.ttf': 'font/ttf',
  '.webp': 'image/webp',
}

export function createAppServer() {
  return http.createServer(async (req, res) => {
    // Normalize URL and guard against malformed percent-encoding
    const parsedUrl = new URL(req.url || '/', `http://${req.headers.host || 'localhost'}`)
    let pathname
    try {
      pathname = decodeURIComponent(parsedUrl.pathname)
    } catch {
      return sendText(res, 400, '400 Bad Request')
    }

    // API endpoints for OTP password reset
    if (req.method === 'POST' && pathname === '/api/auth/send-otp') {
      await handleSendOtp(req, res)
      return
    }
    if (req.method === 'POST' && pathname === '/api/auth/verify-otp') {
      await handleVerifyOtp(req, res)
      return
    }

    // Security check to prevent directory traversal (strict boundary check)
    const safePath = path.resolve(DIST_DIR, `.${pathname}`)
    if (safePath !== DIST_DIR && !safePath.startsWith(DIST_DIR + path.sep)) {
      return sendText(res, 403, '403 Forbidden')
    }

    // Check if file exists
    fs.stat(safePath, (err, stats) => {
      if (!err && stats.isFile()) {
        serveFile(safePath, res)
        return
      }

      if (!err && stats.isDirectory()) {
        const indexPath = path.join(safePath, 'index.html')
        if (fs.existsSync(indexPath)) {
          serveFile(indexPath, res)
          return
        }
      }

      // SPA Fallback: Route all non-file routes to /index.html
      const fallbackPath = path.join(DIST_DIR, 'index.html')
      if (fs.existsSync(fallbackPath)) {
        serveFile(fallbackPath, res)
      } else {
        sendText(res, 404, '404 Not Found - Build dist directory missing. Run npm run build first.')
      }
    })
  })
}

function serveFile(filePath, res) {
  const ext = path.extname(filePath).toLowerCase()
  const contentType = MIME_TYPES[ext] || 'application/octet-stream'

  const headers = {
    ...SECURITY_HEADERS,
    'Content-Type': contentType,
  }
  if (filePath.includes(`${path.sep}assets${path.sep}`)) {
    headers['Cache-Control'] = 'public, max-age=31536000, immutable'
  } else {
    headers['Cache-Control'] = 'no-cache'
  }

  res.writeHead(200, headers)
  const stream = fs.createReadStream(filePath)
  stream.pipe(res)
}

export { otpStore }

const isMainEntry =
  Boolean(process.argv[1]) && path.resolve(process.argv[1]) === fileURLToPath(import.meta.url)

if (isMainEntry) {
  const server = createAppServer()
  server.listen(PORT, '0.0.0.0', () => {
    console.log(`[AirIQ Production Server] Listening on http://0.0.0.0:${PORT}`)
  })
}
