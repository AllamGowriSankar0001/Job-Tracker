import { useEffect, useState } from 'react'
import { Link, useNavigate } from 'react-router-dom'
import { PageHeader, Spinner, EmptyState } from '@/components/common/PageHeader'
import { Button } from '@/components/common/Button'
import { Input } from '@/components/common/FormField'
import { ApplicationTable, ApplicationCard } from '@/components/applications/ApplicationTable'
import { StatusSelector } from '@/components/applications/StatusSelector'
import { ConfirmationModal, Modal } from '@/components/common/ConfirmationModal'
import { STATUSES, labelize } from '@/lib/constants'
import { deleteApplication, listApplications, patchApplicationStatus } from '@/services/applicationService'
import { useToast } from '@/context/ToastContext'
import type { Application, Pagination } from '@/types'

export function ApplicationsPage() {
  const { notify } = useToast()
  const navigate = useNavigate()
  const [items, setItems] = useState<Application[]>([])
  const [pagination, setPagination] = useState<Pagination | null>(null)
  const [status, setStatus] = useState('all')
  const [q, setQ] = useState('')
  const [page, setPage] = useState(1)
  const [loading, setLoading] = useState(true)
  const [deleteId, setDeleteId] = useState<string | null>(null)
  const [statusJob, setStatusJob] = useState<Application | null>(null)
  const [nextStatus, setNextStatus] = useState('applied')

  async function load() {
    setLoading(true)
    try {
      const data = await listApplications({ status: status === 'all' ? undefined : status, q, page, limit: 10 })
      setItems(data.items)
      setPagination(data.pagination)
    } finally {
      setLoading(false)
    }
  }

  useEffect(() => {
    load().catch(() => notify('Could not load applications', 'error'))
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [status, page])

  return (
    <div className="page-shell">
      <PageHeader
        title="Applications"
        description="Search, filter, and update every role in your pipeline."
        actions={
          <Link to="/applications/new">
            <Button>Add application</Button>
          </Link>
        }
      />
      <form
        className="flex flex-col gap-2 sm:flex-row"
        onSubmit={(e) => {
          e.preventDefault()
          setPage(1)
          load().catch(() => notify('Search failed', 'error'))
        }}
      >
        <Input placeholder="Search company, title, or contact" value={q} onChange={(e) => setQ(e.target.value)} />
        <Button type="submit" variant="secondary">
          Search
        </Button>
      </form>
      <div className="flex gap-2 overflow-x-auto pb-1">
        {['all', ...STATUSES].map((s) => (
          <button
            key={s}
            type="button"
            onClick={() => {
              setStatus(s)
              setPage(1)
            }}
            className={`shrink-0 rounded-full px-3 py-1 text-xs font-semibold ${status === s ? 'bg-[var(--primary)] text-white' : 'bg-[var(--surface)] border border-[var(--border)]'}`}
          >
            {s === 'all' ? 'All' : labelize(s)}
          </button>
        ))}
      </div>
      {loading ? (
        <Spinner />
      ) : !items.length ? (
        <EmptyState title="No applications" description="Add a saved job or an application you already submitted." action={<Button onClick={() => navigate('/applications/new')}>Add application</Button>} />
      ) : (
        <>
          <div className="hidden md:block">
            <ApplicationTable jobs={items} onStatus={setStatusJob} onDelete={setDeleteId} />
          </div>
          <div className="grid gap-3 md:hidden">
            {items.map((job) => (
              <ApplicationCard key={job._id} job={job} onDelete={setDeleteId} />
            ))}
          </div>
        </>
      )}
      {pagination && pagination.pages > 1 ? (
        <div className="flex items-center justify-center gap-2">
          <Button variant="outline" size="sm" disabled={page <= 1} onClick={() => setPage((p) => p - 1)}>
            Previous
          </Button>
          <span className="text-sm">
            {page} / {pagination.pages}
          </span>
          <Button variant="outline" size="sm" disabled={page >= pagination.pages} onClick={() => setPage((p) => p + 1)}>
            Next
          </Button>
        </div>
      ) : null}
      <ConfirmationModal
        open={Boolean(deleteId)}
        onClose={() => setDeleteId(null)}
        title="Delete application"
        message="This removes the application and its interview rounds. Related emails stay in history."
        confirmLabel="Delete"
        danger
        onConfirm={async () => {
          if (!deleteId) return
          await deleteApplication(deleteId)
          notify('Application deleted')
          load().catch(() => undefined)
        }}
      />
      <Modal open={Boolean(statusJob)} onClose={() => setStatusJob(null)} title="Change status" size="sm">
        {statusJob ? (
          <div className="grid gap-3">
            <StatusSelector value={nextStatus} onChange={setNextStatus} />
            <Button
              onClick={async () => {
                await patchApplicationStatus(statusJob._id, nextStatus)
                notify('Status updated')
                setStatusJob(null)
                load().catch(() => undefined)
              }}
            >
              Save
            </Button>
          </div>
        ) : null}
      </Modal>
    </div>
  )
}
