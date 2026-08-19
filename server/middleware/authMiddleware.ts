import type { Request, Response, NextFunction } from 'express'
import jwt from 'jsonwebtoken'
import { fail } from '../utils/response.js'

export interface AuthPayload {
  userId: string
  email: string
}

export interface AuthedRequest extends Request {
  auth?: AuthPayload
  user?: { _id: string; email: string }
}

export function requireAuth(req: AuthedRequest, res: Response, next: NextFunction): void {
  const header = req.headers.authorization
  if (!header?.startsWith('Bearer ')) {
    fail(res, 'Authentication required', 401)
    return
  }

  const token = header.slice(7)
  const secret = process.env.JWT_SECRET
  if (!secret) {
    fail(res, 'Server auth is not configured', 500)
    return
  }

  try {
    const payload = jwt.verify(token, secret) as AuthPayload
    req.auth = { userId: payload.userId, email: payload.email }
    req.user = { _id: payload.userId, email: payload.email }
    next()
  } catch {
    fail(res, 'Invalid or expired token', 401)
  }
}

export function signToken(payload: AuthPayload): string {
  const secret = process.env.JWT_SECRET
  if (!secret) throw new Error('JWT_SECRET is missing')
  const expiresIn = process.env.JWT_EXPIRES_IN || '7d'
  return jwt.sign(payload, secret, { expiresIn } as jwt.SignOptions)
}

export function userIdOf(req: AuthedRequest): string {
  return req.auth!.userId
}
