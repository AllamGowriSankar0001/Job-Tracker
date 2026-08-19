export interface AuthUser {
  id: string
  name: string
  email: string
  profile?: {
    phone?: string
    location?: string
    linkedinUrl?: string
    githubUrl?: string
    portfolioUrl?: string
    resumeUrl?: string
  }
}

export interface Application {
  _id: string
  company: { name: string; website?: string; linkedinUrl?: string }
  position: {
    title: string
    department?: string
    employmentType?: string
    location?: string
    remoteType?: string
  }
  jobUrl?: string
  source: string
  status: string
  appliedAt?: string | null
  salary?: { min?: number | null; max?: number | null; currency?: string }
  contact?: { name?: string; email?: string; designation?: string; linkedinUrl?: string }
  notes?: string
  followUpDate?: string | null
  followUpNote?: string
  lastContactedAt?: string | null
  tags?: string[]
  statusHistory?: { status: string; changedAt: string; note?: string }[]
  createdAt?: string
  updatedAt?: string
}

export interface Interview {
  _id: string
  applicationId: string
  roundNumber: number
  type: string
  title?: string
  scheduledAt?: string | null
  durationMinutes?: number
  meetingUrl?: string
  interviewer?: { name?: string; email?: string; designation?: string }
  status: string
  notes?: string
  feedback?: string
}

export interface ColdEmail {
  _id: string
  applicationId?: string | null
  companyName?: string
  recipient: { name?: string; email: string; designation?: string }
  subject: string
  body: string
  status: string
  sentAt?: string | null
  errorMessage?: string
  createdAt?: string
}

export interface EmailTemplate {
  _id: string
  name: string
  subject: string
  body: string
  variables?: string[]
}

export interface Stats {
  total: number
  saved: number
  applied: number
  screening: number
  interview: number
  offer: number
  accepted: number
  rejected: number
  withdrawn: number
  noResponse: number
  interviewsUpcoming: number
  followUpsUpcoming: number
  emailsSent: number
}

export interface EmailSettings {
  provider: string
  emailAddress: string
  isConfigured: boolean
  lastVerifiedAt: string | null
}

export interface Pagination {
  page: number
  limit: number
  total: number
  pages: number
}
