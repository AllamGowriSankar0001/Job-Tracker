import { Link } from 'react-router-dom'
import type { Application } from '@/types'
import { StatusBadge } from './StatusBadge'
import { Button } from '@/components/common/Button'
import { format } from 'date-fns'

function fmt(d?: string | null) {
  if (!d) return '—'
  try {
    return format(new Date(d), 'dd MMM yyyy')
  } catch {
    return '—'
  }
}

export function ApplicationCard({
  job,
  onDelete,
}: {
  job: Application
  onDelete?: (id: string) => void
}) {
  return (
    <div className="card flex flex-col gap-3 p-4">
      <div className="flex items-start justify-between gap-2">
        <div>
          <p className="font-semibold text-[var(--text-h)]">{job.company.name}</p>
          <p className="text-sm text-[var(--text-muted)]">{job.position.title}</p>
        </div>
        <StatusBadge status={job.status} />
      </div>
      <p className="text-xs text-[var(--text-muted)]">{job.position.location || 'Location not set'}</p>
      <p className="text-xs">Follow-up: {fmt(job.followUpDate)}</p>
      <div className="flex gap-2">
        <Link to={`/applications/${job._id}`}>
          <Button size="sm" variant="secondary">
            View
          </Button>
        </Link>
        {onDelete ? (
          <Button size="sm" variant="ghost" onClick={() => onDelete(job._id)}>
            Delete
          </Button>
        ) : null}
      </div>
    </div>
  )
}

export function ApplicationTable({
  jobs,
  onStatus,
  onDelete,
}: {
  jobs: Application[]
  onStatus: (job: Application) => void
  onDelete: (id: string) => void
}) {
  return (
    <div className="card overflow-x-auto">
      <table className="min-w-[800px] w-full text-left text-sm">
        <thead className="border-b border-[var(--border)] bg-[var(--bg)]/70 text-xs uppercase tracking-wide text-[var(--text-muted)]">
          <tr>
            <th className="px-4 py-3">Company</th>
            <th className="px-4 py-3">Position</th>
            <th className="px-4 py-3">Location</th>
            <th className="px-4 py-3">Applied</th>
            <th className="px-4 py-3">Source</th>
            <th className="px-4 py-3">Status</th>
            <th className="px-4 py-3">Follow-up</th>
            <th className="px-4 py-3">Actions</th>
          </tr>
        </thead>
        <tbody>
          {jobs.map((job) => (
            <tr key={job._id} className="border-b border-[var(--border)] last:border-0">
              <td className="px-4 py-3 font-medium text-[var(--text-h)]">{job.company.name}</td>
              <td className="px-4 py-3">{job.position.title}</td>
              <td className="px-4 py-3">{job.position.location || '—'}</td>
              <td className="px-4 py-3">{fmt(job.appliedAt)}</td>
              <td className="px-4 py-3 capitalize">{job.source.replace('_', ' ')}</td>
              <td className="px-4 py-3">
                <StatusBadge status={job.status} />
              </td>
              <td className="px-4 py-3">{fmt(job.followUpDate)}</td>
              <td className="px-4 py-3">
                <div className="flex flex-wrap gap-1">
                  <Link to={`/applications/${job._id}`} className="text-[var(--primary)] font-semibold text-xs">
                    View
                  </Link>
                  <Link to={`/applications/${job._id}/edit`} className="text-xs font-semibold">
                    Edit
                  </Link>
                  <button type="button" className="text-xs font-semibold" onClick={() => onStatus(job)}>
                    Status
                  </button>
                  <button type="button" className="text-xs font-semibold text-[var(--danger)]" onClick={() => onDelete(job._id)}>
                    Delete
                  </button>
                </div>
              </td>
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  )
}
