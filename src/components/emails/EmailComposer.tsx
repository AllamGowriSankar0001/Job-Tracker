import { useEffect, useState } from 'react'
import { Field, Input, Select, Textarea } from '@/components/common/FormField'
import { Button } from '@/components/common/Button'
import type { Application, EmailTemplate } from '@/types'
import { listTemplates, previewTemplate } from '@/services/emailService'
import { listApplications } from '@/services/applicationService'
import { TEMPLATE_VARS } from '@/lib/constants'

export type ComposerValues = {
  recipientName: string
  recipientEmail: string
  designation: string
  companyName: string
  applicationId: string
  templateId: string
  subject: string
  body: string
  jobTitle: string
}

export function EmailTemplateSelector({
  value,
  templates,
  onChange,
}: {
  value: string
  templates: EmailTemplate[]
  onChange: (id: string, template?: EmailTemplate) => void
}) {
  return (
    <Select
      id="template"
      value={value}
      onChange={(e) => {
        const id = e.target.value
        onChange(id, templates.find((t) => t._id === id))
      }}
    >
      <option value="">No template</option>
      {templates.map((t) => (
        <option key={t._id} value={t._id}>
          {t.name}
        </option>
      ))}
    </Select>
  )
}

export function EmailComposer({
  initial,
  onSend,
  onTest,
  sending,
}: {
  initial?: Partial<ComposerValues>
  onSend: (values: ComposerValues) => Promise<void>
  onTest: (values: ComposerValues) => Promise<void>
  sending: boolean
}) {
  const [templates, setTemplates] = useState<EmailTemplate[]>([])
  const [apps, setApps] = useState<Application[]>([])
  const [values, setValues] = useState<ComposerValues>({
    recipientName: initial?.recipientName ?? '',
    recipientEmail: initial?.recipientEmail ?? '',
    designation: initial?.designation ?? '',
    companyName: initial?.companyName ?? '',
    applicationId: initial?.applicationId ?? '',
    templateId: '',
    subject: initial?.subject ?? '',
    body: initial?.body ?? '',
    jobTitle: initial?.jobTitle ?? '',
  })
  const [error, setError] = useState('')

  useEffect(() => {
    listTemplates().then((r) => setTemplates(r.templates)).catch(() => undefined)
    listApplications({ limit: 50 }).then((r) => setApps(r.items)).catch(() => undefined)
  }, [])

  function set<K extends keyof ComposerValues>(key: K, val: ComposerValues[K]) {
    setValues((v) => ({ ...v, [key]: val }))
  }

  async function applyTemplate(template?: EmailTemplate) {
    if (!template) return
    const preview = await previewTemplate({
      subject: template.subject,
      body: template.body,
      recipientName: values.recipientName,
      companyName: values.companyName,
      jobTitle: values.jobTitle,
    })
    setValues((v) => ({ ...v, subject: preview.subject, body: preview.body, templateId: template._id }))
  }

  return (
    <form
      className="grid gap-4"
      onSubmit={async (e) => {
        e.preventDefault()
        setError('')
        if (!values.recipientEmail || !values.subject || !values.body) {
          setError('Recipient email, subject, and body are required')
          return
        }
        try {
          await onSend(values)
        } catch (err) {
          setError(err instanceof Error ? err.message : 'Could not send')
        }
      }}
    >
      <div className="grid gap-4 md:grid-cols-2">
        <Field label="Recipient name" id="rname">
          <Input id="rname" value={values.recipientName} onChange={(e) => set('recipientName', e.target.value)} />
        </Field>
        <Field label="Recipient email" id="remail">
          <Input id="remail" type="email" required value={values.recipientEmail} onChange={(e) => set('recipientEmail', e.target.value)} />
        </Field>
        <Field label="Designation" id="rdes">
          <Input id="rdes" value={values.designation} onChange={(e) => set('designation', e.target.value)} />
        </Field>
        <Field label="Company" id="rco">
          <Input id="rco" value={values.companyName} onChange={(e) => set('companyName', e.target.value)} />
        </Field>
        <Field label="Related job / application" id="rapp" className="md:col-span-2">
          <Select
            id="rapp"
            value={values.applicationId}
            onChange={(e) => {
              const id = e.target.value
              const app = apps.find((a) => a._id === id)
              setValues((v) => ({
                ...v,
                applicationId: id,
                companyName: app?.company.name ?? v.companyName,
                jobTitle: app?.position.title ?? v.jobTitle,
                recipientName: app?.contact?.name || v.recipientName,
                recipientEmail: app?.contact?.email || v.recipientEmail,
                designation: app?.contact?.designation || v.designation,
              }))
            }}
          >
            <option value="">None</option>
            {apps.map((a) => (
              <option key={a._id} value={a._id}>
                {a.company.name} — {a.position.title}
              </option>
            ))}
          </Select>
        </Field>
        <Field label="Template" id="template" className="md:col-span-2">
          <EmailTemplateSelector
            value={values.templateId}
            templates={templates}
            onChange={(_, t) => applyTemplate(t).catch((err) => setError(err instanceof Error ? err.message : 'Preview failed'))}
          />
        </Field>
        <Field label="Subject" id="subj" className="md:col-span-2">
          <Input id="subj" required value={values.subject} onChange={(e) => set('subject', e.target.value)} />
        </Field>
        <Field label="Email body" id="body" className="md:col-span-2" hint={`Variables: ${TEMPLATE_VARS.map((v) => `{{${v}}}`).join(' ')}`}>
          <Textarea id="body" required className="min-h-48" value={values.body} onChange={(e) => set('body', e.target.value)} />
        </Field>
      </div>
      {error ? <p className="rounded-[var(--radius-sm)] bg-[var(--danger-soft)] px-3 py-2 text-sm text-[var(--danger)]">{error}</p> : null}
      <div className="flex flex-wrap gap-2">
        <Button
          type="button"
          variant="outline"
          disabled={sending}
          onClick={async () => {
            setError('')
            try {
              await onTest(values)
            } catch (err) {
              setError(err instanceof Error ? err.message : 'Test failed')
            }
          }}
        >
          Send test email
        </Button>
        <Button type="submit" disabled={sending}>
          {sending ? 'Sending…' : 'Send email'}
        </Button>
      </div>
    </form>
  )
}
