import type { ColdEmail } from '@/types'
import { StatusBadge } from '@/components/applications/StatusBadge'
import { format } from 'date-fns'
import { EmptyState } from '@/components/common/PageHeader'

export function EmailHistory({ emails }: { emails: ColdEmail[] }) {
  if (!emails.length) {
    return <EmptyState title="No emails yet" description="Send a cold email to see history here." />
  }
  return (
    <div className="card divide-y divide-[var(--border)]">
      {emails.map((e) => (
        <div key={e._id} className="px-4 py-3">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <p className="font-semibold text-[var(--text-h)]">{e.recipient.email}</p>
            <StatusBadge status={e.status} />
          </div>
          <p className="text-sm">{e.subject}</p>
          <p className="text-xs text-[var(--text-muted)]">
            {e.companyName || 'No company'} · {e.sentAt ? format(new Date(e.sentAt), 'dd MMM yyyy, p') : e.createdAt ? format(new Date(e.createdAt), 'dd MMM yyyy') : ''}
          </p>
          {e.errorMessage ? <p className="mt-1 text-xs text-[var(--danger)]">{e.errorMessage}</p> : null}
        </div>
      ))}
    </div>
  )
}
