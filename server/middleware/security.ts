import type { Request, Response, NextFunction } from 'express'
import { fail } from '../utils/response.js'

const buckets = new Map<string, { count: number; resetAt: number }>()

function clientKey(req: Request): string {
  const forwarded = req.headers['x-forwarded-for']
  const ip = typeof forwarded === 'string' ? forwarded.split(',')[0]!.trim() : req.ip || 'unknown'
  const email = String(req.body?.email ?? '').toLowerCase().slice(0, 80)
  return `${ip}:${email}`
}

export function authRateLimit(req: Request, res: Response, next: NextFunction): void {
  const windowMs = Number(process.env.AUTH_RATE_WINDOW_MS || 15 * 60 * 1000)
  const max = Number(process.env.AUTH_RATE_LIMIT || 8)
  const key = clientKey(req)
  const now = Date.now()
  const current = buckets.get(key)

  if (!current || current.resetAt < now) {
    buckets.set(key, { count: 1, resetAt: now + windowMs })
    next()
    return
  }

  current.count += 1
  if (current.count > max) {
    const retryMin = Math.max(1, Math.ceil((current.resetAt - now) / 60000))
    res.setHeader('Retry-After', String(Math.ceil((current.resetAt - now) / 1000)))
    fail(res, `Too many attempts. Try again in ${retryMin} minute${retryMin === 1 ? '' : 's'}.`, 429)
    return
  }
  next()
}

export function securityHeaders(_req: Request, res: Response, next: NextFunction): void {
  res.setHeader('X-Content-Type-Options', 'nosniff')
  res.setHeader('X-Frame-Options', 'DENY')
  res.setHeader('Referrer-Policy', 'strict-origin-when-cross-origin')
  res.setHeader('X-XSS-Protection', '0')
  res.setHeader('Permissions-Policy', 'camera=(), microphone=(), geolocation=()')
  res.setHeader('Cache-Control', 'no-store')
  next()
}
