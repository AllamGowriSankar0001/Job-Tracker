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

export function sanitizeEmailInput(value: string): string {
  return stripControls(value)
    .toLowerCase()
    .replace(/\s+/g, '')
    .replace(/[^a-z0-9.@_%+-]/g, '')
    .slice(0, EMAIL_MAX)
}

export function sanitizeNameInput(value: string): string {
  return stripControls(value).replace(/\s+/g, ' ').slice(0, NAME_MAX)
}

export function sanitizePasswordInput(value: string): string {
  return stripControls(value).slice(0, PASSWORD_MAX)
}

export function isValidEmail(value: string): boolean {
  if (!value || value.length > EMAIL_MAX) return false
  if (value.includes('..') || value.startsWith('.') || value.includes('@.') || value.includes('.@')) {
    return false
  }
  return EMAIL_RE.test(value)
}

export function validateEmailField(value: string): string | null {
  const email = sanitizeEmailInput(value)
  if (!email) return 'Email is required'
  if (email.length > EMAIL_MAX) return `Email must be ${EMAIL_MAX} characters or fewer`
  if (!email.includes('@')) return 'Enter a valid email address'
  if (!isValidEmail(email)) return 'Enter a valid email address'
  return null
}

export function validatePasswordField(value: string, { isNew } = { isNew: false }): string | null {
  const password = sanitizePasswordInput(value)
  if (!password) return 'Password is required'
  if (password.length > PASSWORD_MAX) return `Password must be ${PASSWORD_MAX} characters or fewer`
  if (isNew && password.length < PASSWORD_MIN) {
    return `Password must be at least ${PASSWORD_MIN} characters`
  }
  if (isNew && !/[A-Za-z]/.test(password)) return 'Password must include a letter'
  if (isNew && !/[0-9]/.test(password)) return 'Password must include a number'
  if (/\s/.test(password)) return 'Password cannot contain spaces'
  return null
}

export function validateNameField(value: string): string | null {
  const name = sanitizeNameInput(value).trim()
  if (!name) return 'Name is required'
  if (name.length < NAME_MIN) return `Name must be at least ${NAME_MIN} characters`
  if (!/^[\p{L}\p{M}'’.\- ]+$/u.test(name)) return 'Name can only include letters, spaces, and basic punctuation'
  return null
}
