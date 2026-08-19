import { useEffect, useState } from 'react'
import { Field, Input, Select, Textarea } from '@/components/common/FormField'
import { Button } from '@/components/common/Button'
import { SOURCES, STATUSES, labelize } from '@/lib/constants'
import type { Application } from '@/types'

export type ApplicationFormValues = {
  companyName: string
  jobTitle: string
  jobUrl: string
  website: string
  companyLinkedin: string
  location: string
  remoteType: string
  employmentType: string
  department: string
  salaryMin: string
  salaryMax: string
  currency: string
  source: string
  contactName: string
  contactEmail: string
  contactDesignation: string
  contactLinkedin: string
  appliedAt: string
  followUpDate: string
  followUpNote: string
  tags: string
  notes: string
  status: string
}

export function emptyForm(): ApplicationFormValues {
  return {
    companyName: '',
    jobTitle: '',
    jobUrl: '',
    website: '',
    companyLinkedin: '',
    location: '',
    remoteType: '',
    employmentType: '',
    department: '',
    salaryMin: '',
    salaryMax: '',
    currency: 'USD',
    source: 'other',
    contactName: '',
    contactEmail: '',
    contactDesignation: '',
    contactLinkedin: '',
    appliedAt: '',
    followUpDate: '',
    followUpNote: '',
    tags: '',
    notes: '',
    status: 'saved',
  }
}

export function fromApplication(job: Application): ApplicationFormValues {
  return {
    ...emptyForm(),
    companyName: job.company.name,
    jobTitle: job.position.title,
    jobUrl: job.jobUrl ?? '',
    website: job.company.website ?? '',
    companyLinkedin: job.company.linkedinUrl ?? '',
    location: job.position.location ?? '',
    remoteType: job.position.remoteType ?? '',
    employmentType: job.position.employmentType ?? '',
    department: job.position.department ?? '',
    salaryMin: job.salary?.min != null ? String(job.salary.min) : '',
    salaryMax: job.salary?.max != null ? String(job.salary.max) : '',
    currency: job.salary?.currency ?? 'USD',
    source: job.source,
    contactName: job.contact?.name ?? '',
    contactEmail: job.contact?.email ?? '',
    contactDesignation: job.contact?.designation ?? '',
    contactLinkedin: job.contact?.linkedinUrl ?? '',
    appliedAt: job.appliedAt ? job.appliedAt.slice(0, 10) : '',
    followUpDate: job.followUpDate ? job.followUpDate.slice(0, 10) : '',
    followUpNote: job.followUpNote ?? '',
    tags: (job.tags ?? []).join(', '),
    notes: job.notes ?? '',
    status: job.status,
  }
}

export function toPayload(v: ApplicationFormValues) {
  return {
    company: { name: v.companyName, website: v.website, linkedinUrl: v.companyLinkedin },
    position: {
      title: v.jobTitle,
      location: v.location,
      remoteType: v.remoteType,
      employmentType: v.employmentType,
      department: v.department,
    },
    jobUrl: v.jobUrl,
    source: v.source,
    status: v.status,
    appliedAt: v.appliedAt || null,
    salary: {
      min: v.salaryMin ? Number(v.salaryMin) : null,
      max: v.salaryMax ? Number(v.salaryMax) : null,
      currency: v.currency,
    },
    contact: {
      name: v.contactName,
      email: v.contactEmail,
      designation: v.contactDesignation,
      linkedinUrl: v.contactLinkedin,
    },
    followUpDate: v.followUpDate || null,
    followUpNote: v.followUpNote,
    tags: v.tags,
    notes: v.notes,
  }
}

export function ApplicationForm({
  initial,
  submitLabel,
  onSubmit,
}: {
  initial?: ApplicationFormValues
  submitLabel: string
  onSubmit: (values: ApplicationFormValues) => Promise<void>
}) {
  const [values, setValues] = useState(initial ?? emptyForm())
  const [error, setError] = useState('')
  const [busy, setBusy] = useState(false)

  useEffect(() => {
    if (initial) setValues(initial)
  }, [initial])

  function set<K extends keyof ApplicationFormValues>(key: K, value: ApplicationFormValues[K]) {
    setValues((v) => ({ ...v, [key]: value }))
  }

  return (
    <form
      className="grid gap-4 md:grid-cols-2"
      onSubmit={async (e) => {
        e.preventDefault()
        setError('')
        if (!values.companyName.trim() || !values.jobTitle.trim()) {
          setError('Company name and job title are required')
          return
        }
        setBusy(true)
        try {
          await onSubmit(values)
        } catch (err) {
          setError(err instanceof Error ? err.message : 'Could not save')
        } finally {
          setBusy(false)
        }
      }}
    >
      <Field label="Company name *" id="companyName">
        <Input id="companyName" value={values.companyName} onChange={(e) => set('companyName', e.target.value)} required />
      </Field>
      <Field label="Job title *" id="jobTitle">
        <Input id="jobTitle" value={values.jobTitle} onChange={(e) => set('jobTitle', e.target.value)} required />
      </Field>
      <Field label="Job URL" id="jobUrl">
        <Input id="jobUrl" value={values.jobUrl} onChange={(e) => set('jobUrl', e.target.value)} placeholder="https://" />
      </Field>
      <Field label="Company website" id="website">
        <Input id="website" value={values.website} onChange={(e) => set('website', e.target.value)} />
      </Field>
      <Field label="Company LinkedIn" id="companyLinkedin">
        <Input id="companyLinkedin" value={values.companyLinkedin} onChange={(e) => set('companyLinkedin', e.target.value)} />
      </Field>
      <Field label="Location" id="location">
        <Input id="location" value={values.location} onChange={(e) => set('location', e.target.value)} />
      </Field>
      <Field label="Remote type" id="remoteType">
        <Select id="remoteType" value={values.remoteType} onChange={(e) => set('remoteType', e.target.value)}>
          <option value="">Select</option>
          <option value="onsite">On-site</option>
          <option value="remote">Remote</option>
          <option value="hybrid">Hybrid</option>
        </Select>
      </Field>
      <Field label="Employment type" id="employmentType">
        <Select id="employmentType" value={values.employmentType} onChange={(e) => set('employmentType', e.target.value)}>
          <option value="">Select</option>
          <option value="full_time">Full-time</option>
          <option value="contract">Contract</option>
          <option value="internship">Internship</option>
        </Select>
      </Field>
      <Field label="Salary min" id="salaryMin">
        <Input id="salaryMin" type="number" value={values.salaryMin} onChange={(e) => set('salaryMin', e.target.value)} />
      </Field>
      <Field label="Salary max" id="salaryMax">
        <Input id="salaryMax" type="number" value={values.salaryMax} onChange={(e) => set('salaryMax', e.target.value)} />
      </Field>
      <Field label="Currency" id="currency">
        <Input id="currency" value={values.currency} onChange={(e) => set('currency', e.target.value)} />
      </Field>
      <Field label="Source" id="source">
        <Select id="source" value={values.source} onChange={(e) => set('source', e.target.value)}>
          {SOURCES.map((s) => (
            <option key={s} value={s}>
              {labelize(s)}
            </option>
          ))}
        </Select>
      </Field>
      <Field label="Recruiter name" id="contactName">
        <Input id="contactName" value={values.contactName} onChange={(e) => set('contactName', e.target.value)} />
      </Field>
      <Field label="Recruiter email" id="contactEmail">
        <Input id="contactEmail" type="email" value={values.contactEmail} onChange={(e) => set('contactEmail', e.target.value)} />
      </Field>
      <Field label="Designation" id="contactDesignation">
        <Input id="contactDesignation" value={values.contactDesignation} onChange={(e) => set('contactDesignation', e.target.value)} />
      </Field>
      <Field label="Recruiter LinkedIn" id="contactLinkedin">
        <Input id="contactLinkedin" value={values.contactLinkedin} onChange={(e) => set('contactLinkedin', e.target.value)} />
      </Field>
      <Field label="Applied date" id="appliedAt">
        <Input id="appliedAt" type="date" value={values.appliedAt} onChange={(e) => set('appliedAt', e.target.value)} />
      </Field>
      <Field label="Follow-up date" id="followUpDate">
        <Input id="followUpDate" type="date" value={values.followUpDate} onChange={(e) => set('followUpDate', e.target.value)} />
      </Field>
      <Field label="Status" id="status">
        <Select id="status" value={values.status} onChange={(e) => set('status', e.target.value)}>
          {STATUSES.map((s) => (
            <option key={s} value={s}>
              {labelize(s)}
            </option>
          ))}
        </Select>
      </Field>
      <Field label="Tags" id="tags" hint="Comma-separated">
        <Input id="tags" value={values.tags} onChange={(e) => set('tags', e.target.value)} />
      </Field>
      <Field label="Follow-up note" id="followUpNote" className="md:col-span-2">
        <Input id="followUpNote" value={values.followUpNote} onChange={(e) => set('followUpNote', e.target.value)} />
      </Field>
      <Field label="Notes" id="notes" className="md:col-span-2">
        <Textarea id="notes" value={values.notes} onChange={(e) => set('notes', e.target.value)} />
      </Field>
      {error ? (
        <p className="md:col-span-2 rounded-[var(--radius-sm)] bg-[var(--danger-soft)] px-3 py-2 text-sm text-[var(--danger)]">{error}</p>
      ) : null}
      <div className="md:col-span-2">
        <Button type="submit" disabled={busy}>
          {busy ? 'Saving…' : submitLabel}
        </Button>
      </div>
    </form>
  )
}
