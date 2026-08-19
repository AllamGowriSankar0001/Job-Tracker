import { useState } from 'react'
import { Field, Input, Select, Textarea } from '@/components/common/FormField'
import { Button } from '@/components/common/Button'
import { INTERVIEW_STATUSES, INTERVIEW_TYPES, labelize } from '@/lib/constants'
import type { Interview } from '@/types'

export function InterviewForm({
  initial,
  onSubmit,
}: {
  initial?: Partial<Interview>
  onSubmit: (body: unknown) => Promise<void>
}) {
  const [roundNumber, setRoundNumber] = useState(String(initial?.roundNumber ?? 1))
  const [type, setType] = useState(initial?.type ?? 'technical')
  const [title, setTitle] = useState(initial?.title ?? '')
  const [scheduledAt, setScheduledAt] = useState(initial?.scheduledAt ? initial.scheduledAt.slice(0, 16) : '')
  const [durationMinutes, setDurationMinutes] = useState(String(initial?.durationMinutes ?? 45))
  const [meetingUrl, setMeetingUrl] = useState(initial?.meetingUrl ?? '')
  const [name, setName] = useState(initial?.interviewer?.name ?? '')
  const [email, setEmail] = useState(initial?.interviewer?.email ?? '')
  const [designation, setDesignation] = useState(initial?.interviewer?.designation ?? '')
  const [status, setStatus] = useState(initial?.status ?? 'scheduled')
  const [notes, setNotes] = useState(initial?.notes ?? '')
  const [feedback, setFeedback] = useState(initial?.feedback ?? '')
  const [busy, setBusy] = useState(false)
  const [error, setError] = useState('')

  return (
    <form
      className="grid gap-3"
      onSubmit={async (e) => {
        e.preventDefault()
        setBusy(true)
        setError('')
        try {
          await onSubmit({
            roundNumber: Number(roundNumber) || 1,
            type,
            title,
            scheduledAt: scheduledAt || null,
            durationMinutes: Number(durationMinutes) || 45,
            meetingUrl,
            interviewer: { name, email, designation },
            status,
            notes,
            feedback,
          })
        } catch (err) {
          setError(err instanceof Error ? err.message : 'Could not save interview')
        } finally {
          setBusy(false)
        }
      }}
    >
      <div className="grid gap-3 sm:grid-cols-2">
        <Field label="Round" id="round">
          <Input id="round" type="number" min={1} value={roundNumber} onChange={(e) => setRoundNumber(e.target.value)} />
        </Field>
        <Field label="Type" id="itype">
          <Select id="itype" value={type} onChange={(e) => setType(e.target.value)}>
            {INTERVIEW_TYPES.map((t) => (
              <option key={t} value={t}>
                {labelize(t)}
              </option>
            ))}
          </Select>
        </Field>
      </div>
      <Field label="Title" id="ititle">
        <Input id="ititle" value={title} onChange={(e) => setTitle(e.target.value)} />
      </Field>
      <Field label="Scheduled at" id="ischedule">
        <Input id="ischedule" type="datetime-local" value={scheduledAt} onChange={(e) => setScheduledAt(e.target.value)} />
      </Field>
      <Field label="Duration (minutes)" id="idur">
        <Input id="idur" type="number" value={durationMinutes} onChange={(e) => setDurationMinutes(e.target.value)} />
      </Field>
      <Field label="Meeting URL" id="imeet">
        <Input id="imeet" value={meetingUrl} onChange={(e) => setMeetingUrl(e.target.value)} />
      </Field>
      <Field label="Interviewer" id="iname">
        <Input id="iname" value={name} onChange={(e) => setName(e.target.value)} />
      </Field>
      <Field label="Interviewer email" id="iemail">
        <Input id="iemail" type="email" value={email} onChange={(e) => setEmail(e.target.value)} />
      </Field>
      <Field label="Designation" id="ides">
        <Input id="ides" value={designation} onChange={(e) => setDesignation(e.target.value)} />
      </Field>
      <Field label="Status" id="istatus">
        <Select id="istatus" value={status} onChange={(e) => setStatus(e.target.value)}>
          {INTERVIEW_STATUSES.map((s) => (
            <option key={s} value={s}>
              {labelize(s)}
            </option>
          ))}
        </Select>
      </Field>
      <Field label="Notes" id="inotes">
        <Textarea id="inotes" value={notes} onChange={(e) => setNotes(e.target.value)} />
      </Field>
      <Field label="Feedback" id="ifeed">
        <Textarea id="ifeed" value={feedback} onChange={(e) => setFeedback(e.target.value)} />
      </Field>
      {error ? <p className="text-sm text-[var(--danger)]">{error}</p> : null}
      <Button type="submit" disabled={busy}>
        {busy ? 'Saving…' : 'Save interview'}
      </Button>
    </form>
  )
}
