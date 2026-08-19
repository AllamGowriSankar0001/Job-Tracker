import type { Application } from '@/types'
import { StatusBadge } from '@/components/applications/StatusBadge'
import { format } from 'date-fns'
import { Link } from 'react-router-dom'

export function FollowUpCard({ job }: { job: Application }) {
  return (
    <Link to={`/applications/${job._id}`} className="card block p-4 hover:shadow-[var(--shadow)]">
      <p className="font-semibold text-[var(--text-h)]">{job.company.name}</p>
      <p className="text-sm text-[var(--text-muted)]">{job.position.title}</p>
      <p className="mt-2 text-sm">
        {job.followUpDate ? format(new Date(job.followUpDate), 'dd MMM yyyy') : '—'}
      </p>
      {job.followUpNote ? <p className="mt-1 text-xs text-[var(--text-muted)]">{job.followUpNote}</p> : null}
      <div className="mt-2">
        <StatusBadge status={job.status} />
      </div>
    </Link>
  )
}
