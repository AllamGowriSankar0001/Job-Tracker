import { useNavigate } from 'react-router-dom'
import { PageHeader } from '@/components/common/PageHeader'
import { ApplicationForm, toPayload } from '@/components/applications/ApplicationForm'
import { createApplication } from '@/services/applicationService'
import { useToast } from '@/context/ToastContext'

export function AddApplicationPage() {
  const navigate = useNavigate()
  const { notify } = useToast()
  return (
    <div className="page-shell">
      <PageHeader title="Add application" description="Save a role you are interested in, or log one you already applied to." />
      <div className="card p-4 sm:p-6">
        <ApplicationForm
          submitLabel="Create application"
          onSubmit={async (values) => {
            const { application } = await createApplication(toPayload(values))
            notify('Application saved')
            navigate(`/applications/${application._id}`)
          }}
        />
      </div>
    </div>
  )
}
