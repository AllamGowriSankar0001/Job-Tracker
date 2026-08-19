import type { Interview } from '@/types'
import { StatusBadge } from '@/components/applications/StatusBadge'
import { labelize } from '@/lib/constants'
import { format } from 'date-fns'
import { Button } from '@/components/common/Button'

export function InterviewCard({
  interview,
  onEdit,
  onDelete,
}: {
  interview: Interview
  onEdit?: () => void
  onDelete?: () => void
}) {
  return (
    <div className="card p-4">
      <div className="flex items-start justify-between gap-2">
        <div>
          <p className="text-xs font-semibold uppercase text-[var(--primary)]">Round {interview.roundNumber}</p>
          <p className="font-semibold text-[var(--text-h)]">{interview.title || labelize(interview.type)}</p>
          <p className="text-sm text-[var(--text-muted)]">{labelize(interview.type)}</p>
          <p className="mt-1 text-sm">
            {interview.scheduledAt ? format(new Date(interview.scheduledAt), 'dd MMM yyyy, p') : 'Date not set'}
          </p>
        </div>
        <StatusBadge status={interview.status} />
      </div>
      {interview.meetingUrl ? (
        <a className="mt-2 inline-block text-sm font-semibold text-[var(--primary)]" href={interview.meetingUrl} target="_blank" rel="noreferrer">
          Meeting link
        </a>
      ) : null}
      <div className="mt-3 flex gap-2">
        {onEdit ? (
          <Button size="sm" variant="secondary" onClick={onEdit}>
            Edit
          </Button>
        ) : null}
        {onDelete ? (
          <Button size="sm" variant="ghost" onClick={onDelete}>
            Delete
          </Button>
        ) : null}
      </div>
    </div>
  )
}
