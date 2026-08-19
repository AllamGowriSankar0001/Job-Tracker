export const STATUSES = [
  'saved',
  'applied',
  'screening',
  'interview',
  'offer',
  'accepted',
  'rejected',
  'withdrawn',
  'no_response',
] as const

export type Status = (typeof STATUSES)[number]

export const PIPELINE: Status[] = ['saved', 'applied', 'screening', 'interview', 'offer', 'accepted']
export const TERMINAL: Status[] = ['rejected', 'withdrawn', 'no_response']

export const SOURCES = [
  'linkedin',
  'indeed',
  'naukri',
  'company_website',
  'referral',
  'cold_email',
  'other',
] as const

export const INTERVIEW_TYPES = [
  'phone_screen',
  'hr',
  'technical',
  'coding',
  'managerial',
  'behavioral',
  'final',
  'other',
] as const

export const INTERVIEW_STATUSES = [
  'scheduled',
  'completed',
  'cancelled',
  'rescheduled',
  'no_show',
] as const

export const EMAIL_STATUSES = ['draft', 'queued', 'sent', 'failed'] as const

export function labelize(value: string) {
  return value.replace(/_/g, ' ').replace(/\b\w/g, (c) => c.toUpperCase())
}

export const TEMPLATE_VARS = [
  'recipientName',
  'companyName',
  'jobTitle',
  'senderName',
  'senderEmail',
  'linkedinUrl',
  'portfolioUrl',
] as const
