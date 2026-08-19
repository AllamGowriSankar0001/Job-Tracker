import { useEffect, useState } from 'react'
import { PageHeader, Spinner, EmptyState } from '@/components/common/PageHeader'
import { Button } from '@/components/common/Button'
import { Field, Input, Textarea } from '@/components/common/FormField'
import { Modal, ConfirmationModal } from '@/components/common/ConfirmationModal'
import { createTemplate, deleteTemplate, listTemplates, updateTemplate } from '@/services/emailService'
import { useToast } from '@/context/ToastContext'
import type { EmailTemplate } from '@/types'
import { TEMPLATE_VARS } from '@/lib/constants'

const DEFAULT_BODY = `Hello {{recipientName}},

I’m reaching out regarding opportunities at {{companyName}}.

I would be glad to share my background and discuss how I could contribute to your team.

Regards,
{{senderName}}`

export function EmailTemplatesPage() {
  const { notify } = useToast()
  const [items, setItems] = useState<EmailTemplate[]>([])
  const [loading, setLoading] = useState(true)
  const [open, setOpen] = useState(false)
  const [editing, setEditing] = useState<EmailTemplate | null>(null)
  const [deleteId, setDeleteId] = useState<string | null>(null)
  const [name, setName] = useState('')
  const [subject, setSubject] = useState('Application for {{jobTitle}} — {{senderName}}')
  const [body, setBody] = useState(DEFAULT_BODY)

  async function load() {
    const data = await listTemplates()
    setItems(data.templates)
  }

  useEffect(() => {
    load().finally(() => setLoading(false))
  }, [])

  function startNew() {
    setEditing(null)
    setName('')
    setSubject('Application for {{jobTitle}} — {{senderName}}')
    setBody(DEFAULT_BODY)
    setOpen(true)
  }

  return (
    <div className="page-shell">
      <PageHeader
        title="Email templates"
        description={`Reusable copy with variables: ${TEMPLATE_VARS.map((v) => `{{${v}}}`).join(', ')}`}
        actions={<Button onClick={startNew}>New template</Button>}
      />
      {loading ? (
        <Spinner />
      ) : !items.length ? (
        <EmptyState title="No templates" description="Create a template to speed up outreach." action={<Button onClick={startNew}>Create template</Button>} />
      ) : (
        <div className="grid gap-3 md:grid-cols-2">
          {items.map((t) => (
            <div key={t._id} className="card p-4">
              <p className="font-semibold text-[var(--text-h)]">{t.name}</p>
              <p className="text-sm text-[var(--text-muted)]">{t.subject}</p>
              <div className="mt-3 flex gap-2">
                <Button
                  size="sm"
                  variant="secondary"
                  onClick={() => {
                    setEditing(t)
                    setName(t.name)
                    setSubject(t.subject)
                    setBody(t.body)
                    setOpen(true)
                  }}
                >
                  Edit
                </Button>
                <Button size="sm" variant="ghost" onClick={() => setDeleteId(t._id)}>
                  Delete
                </Button>
              </div>
            </div>
          ))}
        </div>
      )}
      <Modal open={open} onClose={() => setOpen(false)} title={editing ? 'Edit template' : 'New template'} size="lg">
        <form
          className="grid gap-3"
          onSubmit={async (e) => {
            e.preventDefault()
            if (editing) await updateTemplate(editing._id, { name, subject, body })
            else await createTemplate({ name, subject, body })
            notify('Template saved')
            setOpen(false)
            load().catch(() => undefined)
          }}
        >
          <Field label="Name" id="tname">
            <Input id="tname" value={name} onChange={(e) => setName(e.target.value)} required />
          </Field>
          <Field label="Subject" id="tsub">
            <Input id="tsub" value={subject} onChange={(e) => setSubject(e.target.value)} required />
          </Field>
          <Field label="Body" id="tbody">
            <Textarea id="tbody" className="min-h-48" value={body} onChange={(e) => setBody(e.target.value)} required />
          </Field>
          <Button type="submit">Save</Button>
        </form>
      </Modal>
      <ConfirmationModal
        open={Boolean(deleteId)}
        onClose={() => setDeleteId(null)}
        title="Delete template"
        message="This template will be removed."
        confirmLabel="Delete"
        danger
        onConfirm={async () => {
          if (!deleteId) return
          await deleteTemplate(deleteId)
          notify('Template deleted')
          load().catch(() => undefined)
        }}
      />
    </div>
  )
}
