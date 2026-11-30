import type { H3Event } from 'h3'
import type { LoginInput } from './auth.schema'
import { TooManyRequestsException } from '~~/server/utils/exceptions'

interface Attempt {
  count: number
  resetAt: number
}

// Best-effort limiter. On serverless hosts each instance has its own memory,
// so this slows brute-forcing but is not a hard global limit.
const attempts = new Map<string, Attempt>()

/** Constant-time string comparison (compares SHA-256 digests byte by byte). */
async function safeEqual(a: string, b: string) {
  const encoder = new TextEncoder()
  const [hashA, hashB] = await Promise.all([
    crypto.subtle.digest('SHA-256', encoder.encode(a)),
    crypto.subtle.digest('SHA-256', encoder.encode(b))
  ])

  const x = new Uint8Array(hashA)
  const y = new Uint8Array(hashB)
  let diff = 0

  for (let i = 0; i < x.length; i++) diff |= x[i]! ^ y[i]!

  return diff === 0
}

class AuthService {
  async login(event: H3Event, data: LoginInput) {
    const { password } = data

    const config = useRuntimeConfig(event)
    const adminPassword = config.adminPassword

    if (!adminPassword) {
      throw new InternalServerErrorException(
        'Admin password is not configured'
      )
    }

    const { maxAttempts, windowMinutes } = config.loginRateLimit
    const key = getRequestIP(event, { xForwardedFor: true }) ?? 'unknown'
    const now = Date.now()

    let attempt = attempts.get(key)
    if (attempt && attempt.resetAt <= now) {
      attempts.delete(key)
      attempt = undefined
    }

    if (attempt && attempt.count >= maxAttempts) {
      const retryAfter = Math.ceil((attempt.resetAt - now) / 1000)
      setResponseHeader(event, 'Retry-After', retryAfter)
      throw new TooManyRequestsException(
        `Too many attempts. Try again in ${Math.ceil(retryAfter / 60)} minute(s).`
      )
    }

    if (!(await safeEqual(password, adminPassword))) {
      attempts.set(key, {
        count: (attempt?.count ?? 0) + 1,
        resetAt: attempt?.resetAt ?? now + windowMinutes * 60_000
      })
      throw new UnauthorizedException('Invalid Credentials')
    }

    attempts.delete(key)

    await setUserSession(event, {
      user: {
        name: 'Superuser'
      }
    })

    return { message: 'Login Successful' }
  }
}

export const authService = new AuthService()
