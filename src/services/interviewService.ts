import type { Application, Interview } from '@/types'
import { request } from './api'

export async function listApplicationInterviews(applicationId: string) {
  return request<{ interviews: Interview[] }>(`/api/applications/${applicationId}/interviews`)
}

export async function createInterview(applicationId: string, body: unknown) {
  return request<{ interview: Interview }>(`/api/applications/${applicationId}/interviews`, {
    method: 'POST',
    body: JSON.stringify(body),
  })
}

export async function updateInterview(id: string, body: unknown) {
  return request<{ interview: Interview }>(`/api/interviews/${id}`, {
    method: 'PUT',
    body: JSON.stringify(body),
  })
}

export async function deleteInterview(id: string) {
  return request<{ deleted: boolean }>(`/api/interviews/${id}`, { method: 'DELETE' })
}

export async function listUpcomingInterviews() {
  return request<{ interview: Interview; application: Application | null }[]>('/api/interviews')
}
