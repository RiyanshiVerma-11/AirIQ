// ─────────────────────────────────────────────────────────────
// AirIQ – Auth Service (localStorage MVP)
// Abstracted behind a clean interface so Firebase/Supabase
// can replace internals by touching only this file.
// ─────────────────────────────────────────────────────────────

import type { UserAccount } from '../types/onboarding'

const AUTH_STORAGE_KEY = 'airiq_auth_session'
const USERS_STORAGE_KEY = 'airiq_users_registry'

// ── Types ────────────────────────────────────────────────────

interface StoredUser {
  id: string
  name: string
  email: string
  passwordHash: string
  salt?: string
  createdAt: string
}

interface AuthSession {
  userId: string
  token: string
  expiresAt: string
  isGuest: boolean
}

// ── Helpers ──────────────────────────────────────────────────

function generateRandomHex(byteLength: number): string {
  const bytes = new Uint8Array(byteLength)
  crypto.getRandomValues(bytes)
  return Array.from(bytes)
    .map((b) => b.toString(16).padStart(2, '0'))
    .join('')
}

/** Derives a salted PBKDF2-HMAC-SHA256 digest when salt is provided, or legacy SHA-256 otherwise. */
async function hashPassword(password: string, saltHex?: string): Promise<string> {
  const encoder = new TextEncoder()
  if (saltHex) {
    const keyMaterial = await crypto.subtle.importKey(
      'raw',
      encoder.encode(password),
      'PBKDF2',
      false,
      ['deriveBits']
    )
    const saltBytes = new Uint8Array(
      saltHex.match(/.{1,2}/g)?.map((byte) => parseInt(byte, 16)) || []
    )
    const derivedBits = await crypto.subtle.deriveBits(
      { name: 'PBKDF2', salt: saltBytes, iterations: 100000, hash: 'SHA-256' },
      keyMaterial,
      256
    )
    return Array.from(new Uint8Array(derivedBits))
      .map((b) => b.toString(16).padStart(2, '0'))
      .join('')
  }

  const data = encoder.encode(password + 'airiq_salt_2024')
  const hashBuffer = await crypto.subtle.digest('SHA-256', data)
  return Array.from(new Uint8Array(hashBuffer))
    .map((b) => b.toString(16).padStart(2, '0'))
    .join('')
}

function generateId(): string {
  return `user_${Date.now()}_${generateRandomHex(6)}`
}

function generateToken(): string {
  return `sess_${Date.now()}_${generateRandomHex(16)}`
}

function getUsers(): StoredUser[] {
  try {
    const raw = localStorage.getItem(USERS_STORAGE_KEY)
    return raw ? JSON.parse(raw) : []
  } catch {
    return []
  }
}

function saveUsers(users: StoredUser[]): void {
  localStorage.setItem(USERS_STORAGE_KEY, JSON.stringify(users))
}

function getSession(): AuthSession | null {
  try {
    const raw = localStorage.getItem(AUTH_STORAGE_KEY)
    if (!raw) return null
    const session: AuthSession = JSON.parse(raw)
    if (new Date(session.expiresAt) < new Date()) {
      localStorage.removeItem(AUTH_STORAGE_KEY)
      return null
    }
    return session
  } catch {
    return null
  }
}

function saveSession(session: AuthSession): void {
  localStorage.setItem(AUTH_STORAGE_KEY, JSON.stringify(session))
}

// ── Public API ───────────────────────────────────────────────

export async function signUp(
  name: string,
  email: string,
  password: string
): Promise<UserAccount> {
  const users = getUsers()
  const normalizedEmail = email.toLowerCase().trim()

  if (users.some((u) => u.email === normalizedEmail)) {
    throw new Error('An account with this email already exists. Try signing in.')
  }

  if (password.length < 6) {
    throw new Error('Password must be at least 6 characters long.')
  }

  const salt = generateRandomHex(16)
  const hash = await hashPassword(password, salt)
  const newUser: StoredUser = {
    id: generateId(),
    name: name.trim(),
    email: normalizedEmail,
    passwordHash: hash,
    salt,
    createdAt: new Date().toISOString(),
  }

  users.push(newUser)
  saveUsers(users)

  const session: AuthSession = {
    userId: newUser.id,
    token: generateToken(),
    expiresAt: new Date(Date.now() + 30 * 24 * 60 * 60 * 1000).toISOString(), // 30 days
    isGuest: false,
  }
  saveSession(session)

  return { id: newUser.id, name: newUser.name, email: newUser.email, createdAt: newUser.createdAt }
}

export async function signIn(
  email: string,
  password: string
): Promise<UserAccount> {
  const users = getUsers()
  const normalizedEmail = email.toLowerCase().trim()
  let user = users.find((u) => u.email === normalizedEmail)

  // Auto-provision the built-in demo account on fresh browsers / live deployments
  if (!user && normalizedEmail === 'demo.family@airiq.org' && password === 'cleanair2024') {
    const salt = generateRandomHex(16)
    const hash = await hashPassword(password, salt)
    const demoUser: StoredUser = {
      id: 'user_demo_family',
      name: 'Demo Family',
      email: 'demo.family@airiq.org',
      passwordHash: hash,
      salt,
      createdAt: new Date().toISOString(),
    }
    users.push(demoUser)
    saveUsers(users)
    user = demoUser
  }

  if (!user) {
    throw new Error('No account found with this email. Create a new account?')
  }

  const hash = await hashPassword(password, user.salt)
  if (hash !== user.passwordHash) {
    throw new Error('Incorrect password. Please try again.')
  }

  const session: AuthSession = {
    userId: user.id,
    token: generateToken(),
    expiresAt: new Date(Date.now() + 30 * 24 * 60 * 60 * 1000).toISOString(),
    isGuest: false,
  }
  saveSession(session)

  return { id: user.id, name: user.name, email: user.email, createdAt: user.createdAt }
}

export function signInAsGuest(): UserAccount {
  const guestId = `guest_${Date.now()}`
  const session: AuthSession = {
    userId: guestId,
    token: generateToken(),
    expiresAt: new Date(Date.now() + 7 * 24 * 60 * 60 * 1000).toISOString(), // 7 days
    isGuest: true,
  }
  saveSession(session)

  return {
    id: guestId,
    name: 'Guest',
    email: '',
    createdAt: new Date().toISOString(),
  }
}

export function getCurrentUser(): { user: UserAccount; isGuest: boolean } | null {
  const session = getSession()
  if (!session) return null

  if (session.isGuest) {
    return {
      user: { id: session.userId, name: 'Guest', email: '', createdAt: '' },
      isGuest: true,
    }
  }

  const users = getUsers()
  const user = users.find((u) => u.id === session.userId)
  if (!user) return null

  return {
    user: { id: user.id, name: user.name, email: user.email, createdAt: user.createdAt },
    isGuest: false,
  }
}

export function signOut(): void {
  localStorage.removeItem(AUTH_STORAGE_KEY)
}

export function isAuthenticated(): boolean {
  return getSession() !== null
}

export function updateUserName(newName: string): void {
  const session = getSession()
  if (!session || session.isGuest) return

  const users = getUsers()
  const idx = users.findIndex((u) => u.id === session.userId)
  if (idx >= 0) {
    users[idx].name = newName.trim()
    saveUsers(users)
  }
}

export async function sendPasswordResetOtp(email: string): Promise<string> {
  const normalizedEmail = email.toLowerCase().trim()
  if (!normalizedEmail) {
    throw new Error('Please enter your email address.')
  }

  const controller = new AbortController()
  const timeoutId = setTimeout(() => controller.abort(), 28000)

  let res: Response
  try {
    res = await fetch('/api/auth/send-otp', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ email: normalizedEmail }),
      signal: controller.signal,
    })
  } catch (err: unknown) {
    if (err instanceof Error && err.name === 'AbortError') {
      throw new Error('Request timed out. The server may be waking up or SMTP ports are blocked on this host.')
    }
    throw new Error('Could not reach the email server. Please try again.')
  } finally {
    clearTimeout(timeoutId)
  }

  const data = await res.json().catch(() => ({}))
  if (!res.ok) {
    throw new Error(data.error || 'Could not send OTP email. Please try again.')
  }

  return data.message || 'OTP sent to your email.'
}

export async function resetPasswordWithOtp(
  email: string,
  otp: string,
  newPassword: string
): Promise<UserAccount> {
  const normalizedEmail = email.toLowerCase().trim()
  const cleanOtp = otp.trim()

  if (!/^\d{6}$/.test(cleanOtp)) {
    throw new Error('Please enter the 6-digit OTP sent to your email.')
  }
  if (newPassword.length < 6) {
    throw new Error('New password must be at least 6 characters long.')
  }

  const res = await fetch('/api/auth/verify-otp', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ email: normalizedEmail, otp: cleanOtp }),
  })

  const data = await res.json().catch(() => ({}))
  if (!res.ok) {
    throw new Error(data.error || 'Invalid or expired OTP.')
  }

  const users = getUsers()
  const salt = generateRandomHex(16)
  const hash = await hashPassword(newPassword, salt)
  let user = users.find((u) => u.email === normalizedEmail)

  if (user) {
    user.passwordHash = hash
    user.salt = salt
  } else {
    user = {
      id: generateId(),
      name: normalizedEmail.split('@')[0] || 'AirIQ User',
      email: normalizedEmail,
      passwordHash: hash,
      salt,
      createdAt: new Date().toISOString(),
    }
    users.push(user)
  }

  saveUsers(users)

  const session: AuthSession = {
    userId: user.id,
    token: generateToken(),
    expiresAt: new Date(Date.now() + 30 * 24 * 60 * 60 * 1000).toISOString(),
    isGuest: false,
  }
  saveSession(session)

  return { id: user.id, name: user.name, email: user.email, createdAt: user.createdAt }
}
