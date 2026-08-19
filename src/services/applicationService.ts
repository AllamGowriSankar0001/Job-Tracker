import type { Application, Pagination, Stats } from '@/types'
import { request } from './api'

export async function listApplications(params: Record<string, string | number | undefined> = {}) {
  const qs = new URLSearchParams()
  for (const [k, v] of Object.entries(params)) {
    if (v != null && v !== '') qs.set(k, String(v))
  }
  return request<{ items: Application[]; pagination: Pagination }>(`/api/applications?${qs}`)
}

export async function getApplication(id: string) {
  return request<{ application: Application; interviews: unknown[]; emails: unknown[] }>(
    `/api/applications/${id}`,
  )
}

export async function createApplication(body: unknown) {
  return request<{ application: Application }>('/api/applications', {
    method: 'POST',
    body: JSON.stringify(body),
  })
}

export async function updateApplication(id: string, body: unknown) {
  return request<{ application: Application }>(`/api/applications/${id}`, {
    method: 'PUT',
    body: JSON.stringify(body),
  })
}

export async function deleteApplication(id: string) {
  return request<{ deleted: boolean }>(`/api/applications/${id}`, { method: 'DELETE' })
}

export async function patchApplicationStatus(id: string, status: string, note = '') {
  return request<{ application: Application }>(`/api/applications/${id}/status`, {
    method: 'PATCH',
    body: JSON.stringify({ status, note }),
  })
}

export async function getStats() {
  return request<Stats>('/api/applications/stats')
}

export async function getFollowUps(kind: '' | 'upcoming' | 'overdue' | 'today' = '') {
  const path = kind ? `/api/applications/follow-ups/${kind}` : '/api/applications/follow-ups'
  return request<{ items: Application[]; mode: string }>(path)
}
