import crypto from 'crypto'

const SESSION_COOKIE = 'ignou_session'

export type SessionPayload = {
  userId: string
  email: string
  role: string
  sessionId?: string
  verified?: boolean
  firstName?: string
  lastName?: string
  programme?: string
  enrollmentNumber?: string
  authProvider?: string
  photoUrl?: string | null
  exp: number
}

function getSecret() {
  const secret = process.env.AUTH_SECRET
  if (!secret && process.env.NODE_ENV === 'production') {
    throw new Error('AUTH_SECRET is required in production')
  }

  return secret || 'local-dev-auth-secret-change-before-production'
}

export function hashPassword(password: string, salt = crypto.randomBytes(16).toString('hex')) {
  const hash = crypto.scryptSync(password, salt, 64).toString('hex')
  return `${salt}:${hash}`
}

export function verifyPassword(password: string, stored?: string | null) {
  if (!stored) return false

  const [salt, hash] = stored.split(':')
  if (!salt || !hash) return false

  const candidate = crypto.scryptSync(password, salt, 64)
  const saved = Buffer.from(hash, 'hex')
  return saved.length === candidate.length && crypto.timingSafeEqual(saved, candidate)
}

function signPayload(payload: Record<string, unknown>) {
  const encoded = Buffer.from(JSON.stringify(payload)).toString('base64url')
  const signature = crypto.createHmac('sha256', getSecret()).update(encoded).digest('base64url')
  return `${encoded}.${signature}`
}

function readSignedPayload<T extends Record<string, unknown>>(token?: string | null): T | null {
  if (!token) return null

  const [encoded, signature] = token.split('.')
  if (!encoded || !signature) return null

  const expected = crypto.createHmac('sha256', getSecret()).update(encoded).digest('base64url')
  const signatureBuffer = Buffer.from(signature)
  const expectedBuffer = Buffer.from(expected)
  if (signatureBuffer.length !== expectedBuffer.length || !crypto.timingSafeEqual(signatureBuffer, expectedBuffer)) {
    return null
  }

  try {
    return JSON.parse(Buffer.from(encoded, 'base64url').toString()) as T
  } catch {
    return null
  }
}

export function createSessionToken(payload: Omit<SessionPayload, 'exp'>, maxAgeSeconds = 60 * 60 * 24 * 30) {
  return signPayload({
    ...payload,
    exp: Math.floor(Date.now() / 1000) + maxAgeSeconds,
  })
}

export function readSessionToken(token?: string | null): SessionPayload | null {
  const payload = readSignedPayload<SessionPayload>(token)
  if (!payload?.userId || !payload.email || !payload.role || !payload.exp) return null
  if (payload.exp < Math.floor(Date.now() / 1000)) return null

  return payload
}

export function createTemporaryToken(payload: Record<string, unknown>, maxAgeSeconds = 10 * 60) {
  return signPayload({
    ...payload,
    exp: Math.floor(Date.now() / 1000) + maxAgeSeconds,
  })
}

export function readTemporaryToken<T extends Record<string, unknown>>(token?: string | null): T | null {
  const payload = readSignedPayload<T & { exp?: number }>(token)
  if (!payload?.exp || payload.exp < Math.floor(Date.now() / 1000)) return null
  const { exp, ...rest } = payload
  return rest as T
}

export function createRandomToken(bytes = 32) {
  return crypto.randomBytes(bytes).toString('base64url')
}

export function hashToken(token: string) {
  return crypto.createHash('sha256').update(token).digest('hex')
}

export function generateOtp() {
  return String(crypto.randomInt(0, 1_000_000)).padStart(6, '0')
}

export { SESSION_COOKIE }
