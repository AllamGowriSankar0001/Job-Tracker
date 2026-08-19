import type { Response } from 'express'

export function ok<T>(res: Response, data: T, status = 200) {
  return res.status(status).json({ success: true, data })
}

export function fail(res: Response, message: string, status = 400) {
  return res.status(status).json({ success: false, message })
}

export function sanitizeSmtpError(err: unknown): string {
  const raw = err instanceof Error ? err.message : 'Email delivery failed'
  const stripped = raw
    .replace(/pass(?:word)?[=:].*/gi, '')
    .replace(/[\w.+-]+@gmail\.com/gi, '[redacted]')
    .slice(0, 240)
  if (/invalid login|authentication|username and password/i.test(raw)) {
    return 'Gmail authentication failed. Check the address and App Password (not your normal Gmail password).'
  }
  if (/self signed|certificate|tls/i.test(raw)) {
    return 'Could not establish a secure SMTP connection.'
  }
  return stripped || 'Email delivery failed'
}

export const EMAIL_RE = /^[^\s@]+@[^\s@]+\.[^\s@]+$/
export const URL_RE = /^https?:\/\/.+/i

export function isValidEmail(value: string): boolean {
  return EMAIL_RE.test(value)
}

export function isValidUrl(value: string): boolean {
  if (!value) return true
  try {
    const u = new URL(value)
    return u.protocol === 'http:' || u.protocol === 'https:'
  } catch {
    return URL_RE.test(value)
  }
}
