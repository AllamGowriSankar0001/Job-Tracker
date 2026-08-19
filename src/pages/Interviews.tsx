import { useEffect, useState } from 'react'
import { PageHeader, Spinner, EmptyState } from '@/components/common/PageHeader'
import { InterviewCard } from '@/components/interviews/InterviewCard'
import { listUpcomingInterviews } from '@/services/interviewService'
import type { Application, Interview } from '@/types'

export function InterviewsPage() {
  const [items, setItems] = useState<{ interview: Interview; application: Application | null }[]>([])
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    listUpcomingInterviews()
      .then(setItems)
      .finally(() => setLoading(false))
  }, [])

  return (
    <div className="page-shell">
      <PageHeader title="Interviews" description="Upcoming and open interview rounds across all applications." />
      {loading ? (
        <Spinner />
      ) : !items.length ? (
        <EmptyState title="No interviews yet" description="Add interview rounds from an application’s detail page." />
      ) : (
        <div className="grid gap-3 md:grid-cols-2">
          {items.map(({ interview, application }) => (
            <div key={interview._id}>
              {application ? (
                <p className="mb-1 text-xs font-medium text-[var(--text-muted)]">
                  {application.company.name} · {application.position.title}
                </p>
              ) : null}
              <InterviewCard interview={interview} />
            </div>
          ))}
        </div>
      )}
    </div>
  )
}
