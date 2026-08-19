import { useEffect, useState } from 'react'
import { useSearchParams } from 'react-router-dom'
import { PageHeader, Spinner } from '@/components/common/PageHeader'
import { EmailComposer, type ComposerValues } from '@/components/emails/EmailComposer'
import { EmailHistory } from '@/components/emails/EmailHistory'
import { createColdEmail, listColdEmails, sendColdEmail, sendTestEmail } from '@/services/emailService'
import { getApplication } from '@/services/applicationService'
import { useToast } from '@/context/ToastContext'
import type { ColdEmail } from '@/types'

export function ColdEmailsPage() {
  const { notify } = useToast()
  const [params] = useSearchParams()
  const applicationId = params.get('applicationId') ?? ''
  const [emails, setEmails] = useState<ColdEmail[]>([])
  const [loading, setLoading] = useState(true)
  const [sending, setSending] = useState(false)
  const [initial, setInitial] = useState<Partial<ComposerValues>>({ applicationId })

  async function load() {
    const data = await listColdEmails({ limit: 20, applicationId: applicationId || undefined })
    setEmails(data.items)
  }

  useEffect(() => {
    load().finally(() => setLoading(false))
    if (applicationId) {
      getApplication(applicationId)
        .then(({ application }) => {
          setInitial({
            applicationId,
            companyName: application.company.name,
            jobTitle: application.position.title,
            recipientName: application.contact?.name ?? '',
            recipientEmail: application.contact?.email ?? '',
            designation: application.contact?.designation ?? '',
          })
        })
        .catch(() => undefined)
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [applicationId])

  return (
    <div className="page-shell">
      <PageHeader title="Cold emails" description="Compose personalized outreach. Your Gmail App Password never leaves the server in plaintext." />
      <div className="card p-4 sm:p-6">
        <EmailComposer
          initial={initial}
          sending={sending}
          onTest={async (values) => {
            setSending(true)
            try {
              const result = await sendTestEmail({ subject: values.subject, body: values.body })
              notify(`Test sent to ${result.to}`)
            } finally {
              setSending(false)
            }
          }}
          onSend={async (values) => {
            setSending(true)
            try {
              const { email } = await createColdEmail({
                applicationId: values.applicationId || null,
                companyName: values.companyName,
                recipient: {
                  name: values.recipientName,
                  email: values.recipientEmail,
                  designation: values.designation,
                },
                subject: values.subject,
                body: values.body,
                templateId: values.templateId || null,
              })
              await sendColdEmail(email._id)
              notify('Email sent')
              await load()
            } finally {
              setSending(false)
            }
          }}
        />
      </div>
      <section>
        <h2 className="mb-3 text-sm font-semibold">Sending history</h2>
        {loading ? <Spinner /> : <EmailHistory emails={emails} />}
      </section>
    </div>
  )
}
