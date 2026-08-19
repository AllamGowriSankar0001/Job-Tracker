import { cn } from '@/lib/cn'
import { labelize } from '@/lib/constants'

const tones: Record<string, string> = {
  saved: 'bg-[var(--bg)] text-[var(--text)]',
  applied: 'bg-[var(--primary-soft)] text-[var(--primary)]',
  screening: 'bg-sky-100 text-sky-800',
  interview: 'bg-indigo-100 text-indigo-800',
  offer: 'bg-[var(--warning-soft)] text-[var(--warning)]',
  accepted: 'bg-[var(--success-soft)] text-[var(--success)]',
  rejected: 'bg-[var(--danger-soft)] text-[var(--danger)]',
  withdrawn: 'bg-slate-100 text-slate-600',
  no_response: 'bg-orange-100 text-orange-800',
  draft: 'bg-slate-100 text-slate-600',
  queued: 'bg-sky-100 text-sky-800',
  sent: 'bg-[var(--success-soft)] text-[var(--success)]',
  failed: 'bg-[var(--danger-soft)] text-[var(--danger)]',
  scheduled: 'bg-[var(--primary-soft)] text-[var(--primary)]',
  completed: 'bg-[var(--success-soft)] text-[var(--success)]',
  cancelled: 'bg-slate-100 text-slate-600',
  rescheduled: 'bg-[var(--warning-soft)] text-[var(--warning)]',
  no_show: 'bg-[var(--danger-soft)] text-[var(--danger)]',
}

export function StatusBadge({ status, className }: { status: string; className?: string }) {
  return (
    <span
      className={cn(
        'inline-flex items-center rounded-full px-2.5 py-0.5 text-[11px] font-semibold capitalize',
        tones[status] ?? 'bg-[var(--bg)] text-[var(--text)]',
        className,
      )}
    >
      {labelize(status)}
    </span>
  )
}
