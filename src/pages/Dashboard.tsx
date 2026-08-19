import { useEffect, useState } from 'react'
import { Link } from 'react-router-dom'
import { PageHeader, Spinner, StatsCard } from '@/components/common/PageHeader'
import { StatusBadge } from '@/components/applications/StatusBadge'
import { FollowUpCard } from '@/components/dashboard/FollowUpCard'
import { InterviewCard } from '@/components/interviews/InterviewCard'
import { EmailHistory } from '@/components/emails/EmailHistory'
import { getFollowUps, getStats, listApplications } from '@/services/applicationService'
import { listUpcomingInterviews } from '@/services/interviewService'
import { listColdEmails } from '@/services/emailService'
import { PIPELINE, TERMINAL } from '@/lib/constants'
import type { Application, ColdEmail, Interview, Stats } from '@/types'
import { labelize } from '@/lib/constants'

export function DashboardPage() {
  const [stats, setStats] = useState<Stats | null>(null)
  const [recent, setRecent] = useState<Application[]>([])
  const [followUps, setFollowUps] = useState<Application[]>([])
  const [interviews, setInterviews] = useState<{ interview: Interview; application: Application | null }[]>([])
  const [emails, setEmails] = useState<ColdEmail[]>([])
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    Promise.all([
      getStats(),
      listApplications({ limit: 5 }),
      getFollowUps(),
      listUpcomingInterviews(),
      listColdEmails({ limit: 5 }),
    ])
      .then(([s, apps, fu, iv, em]) => {
        setStats(s)
        setRecent(apps.items)
        setFollowUps(fu.items.slice(0, 6))
        setInterviews(iv.slice(0, 6))
        setEmails(em.items)
      })
      .finally(() => setLoading(false))
  }, [])

  if (loading || !stats) return <Spinner />

  const cards: { label: string; value: number }[] = [
    { label: 'Total applications', value: stats.total },
    { label: 'Applied', value: stats.applied },
    { label: 'Screening', value: stats.screening },
    { label: 'Interviews', value: stats.interview },
    { label: 'Offers', value: stats.offer },
    { label: 'Accepted', value: stats.accepted },
    { label: 'Rejected', value: stats.rejected },
    { label: 'No response', value: stats.noResponse },
  ]

  return (
    <div className="page-shell">
      <PageHeader
        eyebrow="Overview"
        title="Job search pipeline"
        description="Track applications, interviews, follow-ups, and cold emails in one place."
        actions={
          <Link to="/applications/new" className="inline-flex h-11 items-center rounded-[var(--radius-sm)] bg-[var(--primary)] px-4 text-sm font-semibold text-white">
            Add application
          </Link>
        }
      />
      <div className="grid grid-cols-2 gap-3 md:grid-cols-4">
        {cards.map((c) => (
          <StatsCard key={c.label} label={c.label} value={c.value} />
        ))}
      </div>
      <section className="card p-4">
        <h2 className="mb-3 text-sm font-semibold text-[var(--text-h)]">Pipeline</h2>
        <div className="flex flex-wrap items-center gap-2">
          {PIPELINE.map((s, i) => (
            <span key={s} className="flex items-center gap-2">
              <StatusBadge status={s} />
              <span className="text-xs font-semibold text-[var(--text-muted)]">{stats[s as keyof Stats] as number}</span>
              {i < PIPELINE.length - 1 ? <span className="text-[var(--text-muted)]">→</span> : null}
            </span>
          ))}
        </div>
        <div className="mt-3 flex flex-wrap gap-2">
          {TERMINAL.map((s) => (
            <span key={s} className="text-xs text-[var(--text-muted)]">
              {labelize(s)}: {s === 'no_response' ? stats.noResponse : (stats[s as keyof Stats] as number)}
            </span>
          ))}
        </div>
      </section>
      <div className="grid gap-4 lg:grid-cols-2">
        <section>
          <h2 className="mb-3 text-sm font-semibold">Upcoming interviews</h2>
          <div className="grid gap-3">
            {interviews.length ? (
              interviews.map(({ interview, application }) => (
                <div key={interview._id}>
                  {application ? (
                    <p className="mb-1 text-xs text-[var(--text-muted)]">
                      {application.company.name} · {application.position.title}
                    </p>
                  ) : null}
                  <InterviewCard interview={interview} />
                </div>
              ))
            ) : (
              <p className="text-sm text-[var(--text-muted)]">No upcoming interviews.</p>
            )}
          </div>
        </section>
        <section>
          <h2 className="mb-3 text-sm font-semibold">Follow-ups</h2>
          <div className="grid gap-3">
            {followUps.length ? followUps.map((j) => <FollowUpCard key={j._id} job={j} />) : <p className="text-sm text-[var(--text-muted)]">No follow-ups scheduled.</p>}
          </div>
        </section>
      </div>
      <div className="grid gap-4 lg:grid-cols-2">
        <section>
          <h2 className="mb-3 text-sm font-semibold">Recent applications</h2>
          <div className="card divide-y divide-[var(--border)]">
            {recent.map((j) => (
              <Link key={j._id} to={`/applications/${j._id}`} className="flex items-center justify-between px-4 py-3">
                <div>
                  <p className="font-medium text-[var(--text-h)]">{j.company.name}</p>
                  <p className="text-xs text-[var(--text-muted)]">{j.position.title}</p>
                </div>
                <StatusBadge status={j.status} />
              </Link>
            ))}
          </div>
        </section>
        <section>
          <h2 className="mb-3 text-sm font-semibold">Recent emails</h2>
          <EmailHistory emails={emails} />
        </section>
      </div>
    </div>
  )
}
