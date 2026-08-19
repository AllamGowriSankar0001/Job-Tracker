import type { ColdEmail, EmailSettings, EmailTemplate, Pagination } from '@/types'
import { request } from './api'

export async function getEmailSettings() {
  return request<{ emailSettings: EmailSettings }>('/api/email/settings')
}

export async function saveEmailSettings(input: { emailAddress: string; appPassword: string }) {
  return request<{ emailSettings: EmailSettings }>('/api/email/settings', {
    method: 'POST',
    body: JSON.stringify(input),
  })
}

export async function testEmailSettings(input?: { emailAddress?: string; appPassword?: string }) {
  return request<{ verified: boolean }>('/api/email/settings/test', {
    method: 'POST',
    body: JSON.stringify(input ?? {}),
  })
}

export async function deleteEmailSettings() {
  return request<{ emailSettings: EmailSettings }>('/api/email/settings', { method: 'DELETE' })
}

export async function listTemplates() {
  return request<{ templates: EmailTemplate[] }>('/api/cold-email-templates')
}

export async function createTemplate(body: unknown) {
  return request<{ template: EmailTemplate }>('/api/cold-email-templates', {
    method: 'POST',
    body: JSON.stringify(body),
  })
}

export async function updateTemplate(id: string, body: unknown) {
  return request<{ template: EmailTemplate }>(`/api/cold-email-templates/${id}`, {
    method: 'PUT',
    body: JSON.stringify(body),
  })
}

export async function deleteTemplate(id: string) {
  return request<{ deleted: boolean }>(`/api/cold-email-templates/${id}`, { method: 'DELETE' })
}

export async function listColdEmails(params: Record<string, string | number | undefined> = {}) {
  const qs = new URLSearchParams()
  for (const [k, v] of Object.entries(params)) {
    if (v != null && v !== '') qs.set(k, String(v))
  }
  return request<{ items: ColdEmail[]; pagination: Pagination }>(`/api/cold-emails?${qs}`)
}

export async function createColdEmail(body: unknown) {
  return request<{ email: ColdEmail }>('/api/cold-emails', {
    method: 'POST',
    body: JSON.stringify(body),
  })
}

export async function sendColdEmail(id: string) {
  return request<{ email: ColdEmail }>(`/api/cold-emails/${id}/send`, { method: 'POST' })
}

export async function deleteColdEmail(id: string) {
  return request<{ deleted: boolean }>(`/api/cold-emails/${id}`, { method: 'DELETE' })
}

export async function sendTestEmail(body: { subject?: string; body?: string }) {
  return request<{ sent: boolean; to: string }>('/api/cold-emails/test', {
    method: 'POST',
    body: JSON.stringify(body),
  })
}

export async function previewTemplate(body: Record<string, string>) {
  return request<{ subject: string; body: string }>('/api/cold-emails/preview', {
    method: 'POST',
    body: JSON.stringify(body),
  })
}
