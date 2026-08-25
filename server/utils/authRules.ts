export const EMAIL_MAX = 254
export const PASSWORD_MIN = 8
export const PASSWORD_MAX = 72
export const NAME_MIN = 2
export const NAME_MAX = 80

const EMAIL_RE =
  /^[a-z0-9](?:[a-z0-9._%+-]{0,62}[a-z0-9])?@[a-z0-9](?:[a-z0-9-]{0,61}[a-z0-9])?(?:\.[a-z]{2,24})+$/

export function stripControls(value: string): string {
  return value.replace(/[\u0000-\u001F\u007F]/g, '')
}

export function normalizeEmail(value: unknown): string {
  return stripControls(String(value ?? ''))
    .trim()
    .toLowerCase()
    .replace(/\s+/g, '')
    .slice(0, EMAIL_MAX)
}

export function normalizePassword(value: unknown): string {
  return stripControls(String(value ?? '')).slice(0, PASSWORD_MAX + 1)
}

export function normalizeName(value: unknown): string {
  return stripControls(String(value ?? ''))
    .replace(/\s+/g, ' ')
    .trim()
    .slice(0, NAME_MAX)
}

export function isValidEmail(value: string): boolean {
  if (!value || value.length > EMAIL_MAX) return false
  if (value.includes('..') || value.startsWith('.') || value.includes('@.') || value.includes('.@')) {
    return false
  }
  return EMAIL_RE.test(value)
}

export function passwordMeetsPolicy(password: string, { isNew } = { isNew: true }): string | null {
  if (!password) return 'Password is required'
  if (password.length > PASSWORD_MAX) return `Password must be ${PASSWORD_MAX} characters or fewer`
  if (isNew && password.length < PASSWORD_MIN) return `Password must be at least ${PASSWORD_MIN} characters`
  if (isNew && !/[A-Za-z]/.test(password)) return 'Password must include a letter'
  if (isNew && !/[0-9]/.test(password)) return 'Password must include a number'
  if (/\s/.test(password)) return 'Password cannot contain spaces'
  return null
}
