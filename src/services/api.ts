const TOKEN_KEY = 'jt_auth_token'
const USER_KEY = 'jt_auth_user'

export interface AuthUser {
  id: string
  name: string
  email: string
  profile?: Record<string, string>
}

export class ApiError extends Error {
  status: number
  constructor(message: string, status: number) {
    super(message)
    this.status = status
  }
}

function apiBase(): string {
  const raw = (import.meta.env.VITE_API_URL || import.meta.env.API_URL)?.trim()
  if (!raw) {
    throw new Error('Set VITE_API_URL (or API_URL) to your backend origin, e.g. http://localhost:5000')
  }
  return raw.replace(/\/$/, '')
}

export function getToken(): string | null {
  return localStorage.getItem(TOKEN_KEY)
}

export function setSession(token: string, user: AuthUser): void {
  localStorage.setItem(TOKEN_KEY, token)
  localStorage.setItem(USER_KEY, JSON.stringify(user))
}

export function clearSession(): void {
  localStorage.removeItem(TOKEN_KEY)
  localStorage.removeItem(USER_KEY)
}

export function getStoredUser(): AuthUser | null {
  try {
    const raw = localStorage.getItem(USER_KEY)
    return raw ? (JSON.parse(raw) as AuthUser) : null
  } catch {
    return null
  }
}

export async function request<T>(path: string, options: RequestInit = {}): Promise<T> {
  const headers = new Headers(options.headers)
  if (!headers.has('Content-Type') && options.body) {
    headers.set('Content-Type', 'application/json')
  }
  const token = getToken()
  if (token) headers.set('Authorization', `Bearer ${token}`)

  let res: Response
  try {
    res = await fetch(`${apiBase()}${path}`, { ...options, headers })
  } catch {
    throw new ApiError(
      `Cannot reach the API at ${apiBase()}. Start the backend with: cd server && npm run dev`,
      0,
    )
  }
  const text = await res.text()
  let body: { success?: boolean; data?: T; message?: string } | null = null
  if (text) {
    try {
      body = JSON.parse(text)
    } catch {
      body = { message: text }
    }
  }

  if (!res.ok || body?.success === false) {
    const message = body?.message || 'Request failed'
    if (res.status === 401 && path !== '/api/auth/login' && path !== '/api/auth/register') {
      clearSession()
      window.dispatchEvent(new Event('auth:logout'))
    }
    throw new ApiError(message, res.status)
  }

  return (body?.data ?? body) as T
}
