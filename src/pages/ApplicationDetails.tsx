import { useEffect, useState } from 'react'
import { Link, useNavigate, useParams } from 'react-router-dom'
import { format } from 'date-fns'
import { PageHeader, Spinner } from '@/components/common/PageHeader'
import { Button } from '@/components/common/Button'
import { StatusBadge } from '@/components/applications/StatusBadge'
import { ApplicationForm, fromApplication, toPayload } from '@/components/applications/ApplicationForm'
import { InterviewCard } from '@/components/interviews/InterviewCard'
import { InterviewForm } from '@/components/interviews/InterviewForm'
import { EmailHistory } from '@/components/emails/EmailHistory'
import { ConfirmationModal, Modal } from '@/components/common/ConfirmationModal'
import { deleteApplication, getApplication, updateApplication } from '@/services/applicationService'
import { createInterview, deleteInterview, updateInterview } from '@/services/interviewService'
import { useToast } from '@/context/ToastContext'
import type { Application, ColdEmail, Interview } from '@/types'

export function ApplicationDetailsPage() {
  const { id } = useParams()
  const navigate = useNavigate()
  const { notify } = useToast()
  const [job, setJob] = useState<Application | null>(null)
  const [interviews, setInterviews] = useState<Interview[]>([])
  const [emails, setEmails] = useState<ColdEmail[]>([])
  const [editing, setEditing] = useState(false)
  const [interviewOpen, setInterviewOpen] = useState(false)
  const [editingInterview, setEditingInterview] = useState<Interview | null>(null)
  const [deleteOpen, setDeleteOpen] = useState(false)

  async function load() {
    if (!id) return
    const data = await getApplication(id)
    setJob(data.application)
    setInterviews(data.interviews as Interview[])
    setEmails(data.emails as ColdEmail[])
  }

  useEffect(() => {
    load().catch(() => notify('Could not load application', 'error'))
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [id])

  if (!job) return <Spinner />

  return (
    <div className="page-shell">
      <PageHeader
        eyebrow={job.company.name}
        title={job.position.title}
        description={job.position.location || 'Location not set'}
        actions={
          <>
            <Button variant="outline" onClick={() => setEditing((v) => !v)}>
              {editing ? 'Close editor' : 'Edit'}
            </Button>
            <Link to={`/cold-emails?applicationId=${job._id}`}>
              <Button>Send cold email</Button>
            </Link>
            <Button variant="danger" onClick={() => setDeleteOpen(true)}>
              Delete
            </Button>
          </>
        }
      />
      {editing ? (
        <div className="card p-4">
          <ApplicationForm
            initial={fromApplication(job)}
            submitLabel="Save changes"
            onSubmit={async (values) => {
              const { application } = await updateApplication(job._id, toPayload(values))
              setJob(application)
              setEditing(false)
              notify('Application updated')
            }}
          />
        </div>
      ) : null}
      <div className="grid gap-4 lg:grid-cols-2">
        <section className="card p-4">
          <h2 className="mb-3 text-sm font-semibold">Job information</h2>
          <dl className="grid grid-cols-2 gap-2 text-sm">
            <dt className="text-[var(--text-muted)]">Company</dt>
            <dd>{job.company.name}</dd>
            <dt className="text-[var(--text-muted)]">Position</dt>
            <dd>{job.position.title}</dd>
            <dt className="text-[var(--text-muted)]">Location</dt>
            <dd>{job.position.location || '—'}</dd>
            <dt className="text-[var(--text-muted)]">Source</dt>
            <dd className="capitalize">{job.source.replace('_', ' ')}</dd>
            <dt className="text-[var(--text-muted)]">Salary</dt>
            <dd>
              {job.salary?.min || job.salary?.max
                ? `${job.salary?.min ?? '—'} – ${job.salary?.max ?? '—'} ${job.salary?.currency ?? ''}`
                : '—'}
            </dd>
            <dt className="text-[var(--text-muted)]">Job URL</dt>
            <dd>
              {job.jobUrl ? (
                <a className="text-[var(--primary)]" href={job.jobUrl} target="_blank" rel="noreferrer">
                  Open posting
                </a>
              ) : (
                '—'
              )}
            </dd>
          </dl>
        </section>
        <section className="card p-4">
          <h2 className="mb-3 text-sm font-semibold">Application</h2>
          <p className="mb-2">
            Status: <StatusBadge status={job.status} />
          </p>
          <p className="text-sm">Applied: {job.appliedAt ? format(new Date(job.appliedAt), 'dd MMM yyyy') : 'Not applied yet'}</p>
          <h3 className="mt-4 text-xs font-semibold uppercase text-[var(--text-muted)]">Status history</h3>
          <ul className="mt-2 space-y-2 text-sm">
            {(job.statusHistory ?? []).map((h, i) => (
              <li key={i} className="flex items-center justify-between gap-2">
                <StatusBadge status={h.status} />
                <span className="text-xs text-[var(--text-muted)]">
                  {format(new Date(h.changedAt), 'dd MMM yyyy')} {h.note ? `· ${h.note}` : ''}
                </span>
              </li>
            ))}
          </ul>
        </section>
        <section className="card p-4">
          <h2 className="mb-3 text-sm font-semibold">Recruiter / contact</h2>
          <p>{job.contact?.name || '—'}</p>
          <p className="text-sm">{job.contact?.email || ''}</p>
          <p className="text-sm text-[var(--text-muted)]">{job.contact?.designation || ''}</p>
        </section>
        <section className="card p-4">
          <h2 className="mb-3 text-sm font-semibold">Follow-up</h2>
          <p>{job.followUpDate ? format(new Date(job.followUpDate), 'dd MMMM yyyy') : 'No follow-up set'}</p>
          {job.followUpNote ? <p className="mt-2 text-sm">{job.followUpNote}</p> : null}
          <h3 className="mt-4 text-sm font-semibold">Notes</h3>
          <p className="whitespace-pre-wrap text-sm">{job.notes || 'No notes yet.'}</p>
        </section>
      </div>
      <section>
        <div className="mb-3 flex items-center justify-between">
          <h2 className="text-sm font-semibold">Interviews</h2>
          <Button size="sm" onClick={() => { setEditingInterview(null); setInterviewOpen(true) }}>
            Add round
          </Button>
        </div>
        <div className="grid gap-3 md:grid-cols-2">
          {interviews.map((iv) => (
            <InterviewCard
              key={iv._id}
              interview={iv}
              onEdit={() => {
                setEditingInterview(iv)
                setInterviewOpen(true)
              }}
              onDelete={async () => {
                await deleteInterview(iv._id)
                notify('Interview deleted')
                load().catch(() => undefined)
              }}
            />
          ))}
        </div>
      </section>
      <section>
        <h2 className="mb-3 text-sm font-semibold">Cold emails</h2>
        <EmailHistory emails={emails} />
      </section>
      <Modal open={interviewOpen} onClose={() => setInterviewOpen(false)} title={editingInterview ? 'Edit interview' : 'Add interview'} size="lg">
        <InterviewForm
          initial={editingInterview ?? undefined}
          onSubmit={async (body) => {
            if (editingInterview) await updateInterview(editingInterview._id, body)
            else await createInterview(job._id, body)
            notify('Interview saved')
            setInterviewOpen(false)
            load().catch(() => undefined)
          }}
        />
      </Modal>
      <ConfirmationModal
        open={deleteOpen}
        onClose={() => setDeleteOpen(false)}
        title="Delete application"
        message="This cannot be undone."
        confirmLabel="Delete"
        danger
        onConfirm={async () => {
          await deleteApplication(job._id)
          notify('Deleted')
          navigate('/applications')
        }}
      />
    </div>
  )
}
