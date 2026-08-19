import { request, setSession, type AuthUser } from './api'

export async function registerAccount(input: { name: string; email: string; password: string }) {
  const data = await request<{ token: string; user: AuthUser }>('/api/auth/register', {
    method: 'POST',
    body: JSON.stringify(input),
  })
  setSession(data.token, data.user)
  return data
}

export async function loginAccount(input: { email: string; password: string }) {
  const data = await request<{ token: string; user: AuthUser }>('/api/auth/login', {
    method: 'POST',
    body: JSON.stringify(input),
  })
  setSession(data.token, data.user)
  return data
}

export async function fetchMe() {
  return request<{ user: AuthUser }>('/api/auth/me')
}

export async function updateProfile(input: { name: string; profile: Record<string, string> }) {
  return request<{ user: AuthUser }>('/api/auth/profile', {
    method: 'PUT',
    body: JSON.stringify(input),
  })
}

export async function changePassword(input: { currentPassword: string; newPassword: string }) {
  return request<{ message: string }>('/api/auth/password', {
    method: 'PUT',
    body: JSON.stringify(input),
  })
}
