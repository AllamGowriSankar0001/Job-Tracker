import { useEffect, useState } from 'react'
import { PageHeader, Spinner } from '@/components/common/PageHeader'
import { Field, Input } from '@/components/common/FormField'
import { Button } from '@/components/common/Button'
import { ConfirmationModal } from '@/components/common/ConfirmationModal'
import { deleteEmailSettings, getEmailSettings, saveEmailSettings, testEmailSettings } from '@/services/emailService'
import { useToast } from '@/context/ToastContext'
import type { EmailSettings } from '@/types'

export function EmailSettingsPage() {
  const { notify } = useToast()
  const [settings, setSettings] = useState<EmailSettings | null>(null)
  const [emailAddress, setEmailAddress] = useState('')
  const [appPassword, setAppPassword] = useState('')
  const [busy, setBusy] = useState(false)
  const [loading, setLoading] = useState(true)
  const [clearOpen, setClearOpen] = useState(false)
  const [error, setError] = useState('')

  useEffect(() => {
    getEmailSettings()
      .then(({ emailSettings }) => {
        setSettings(emailSettings)
        setEmailAddress(emailSettings.emailAddress)
      })
      .finally(() => setLoading(false))
  }, [])

  if (loading) return <Spinner />

  return (
    <div className="page-shell">
      <PageHeader
        title="Email settings"
        description="Connect Gmail with an App Password. The password is encrypted on the server and is never returned to the browser."
      />
      <div className="card max-w-xl p-4 sm:p-6">
        {settings?.isConfigured ? (
          <p className="mb-4 rounded-[var(--radius-sm)] bg-[var(--success-soft)] px-3 py-2 text-sm text-[var(--success)]">
            Configured for {settings.emailAddress}
            {settings.lastVerifiedAt ? ` · last verified ${new Date(settings.lastVerifiedAt).toLocaleString()}` : ''}
          </p>
        ) : (
          <p className="mb-4 text-sm text-[var(--text-muted)]">Gmail is not configured yet.</p>
        )}
        <form
          className="grid gap-4"
          onSubmit={async (e) => {
            e.preventDefault()
            setBusy(true)
            setError('')
            try {
              const { emailSettings } = await saveEmailSettings({ emailAddress, appPassword })
              setSettings(emailSettings)
              setAppPassword('')
              notify('Gmail configuration saved')
            } catch (err) {
              setError(err instanceof Error ? err.message : 'Save failed')
            } finally {
              setBusy(false)
            }
          }}
        >
          <Field label="Email address" id="gemail">
            <Input id="gemail" type="email" value={emailAddress} onChange={(e) => setEmailAddress(e.target.value)} required />
          </Field>
          <Field label="Gmail App Password" id="gpass" hint="Use a 16-character App Password, not your normal Gmail password.">
            <Input
              id="gpass"
              type="password"
              autoComplete="new-password"
              value={appPassword}
              onChange={(e) => setAppPassword(e.target.value)}
              required
            />
          </Field>
          {error ? <p className="text-sm text-[var(--danger)]">{error}</p> : null}
          <div className="flex flex-wrap gap-2">
            <Button
              type="button"
              variant="outline"
              disabled={busy}
              onClick={async () => {
                setBusy(true)
                setError('')
                try {
                  await testEmailSettings({ emailAddress, appPassword })
                  notify('SMTP connection succeeded')
                } catch (err) {
                  setError(err instanceof Error ? err.message : 'Test failed')
                } finally {
                  setBusy(false)
                }
              }}
            >
              Test connection
            </Button>
            <Button type="submit" disabled={busy}>
              {busy ? 'Saving…' : 'Save email configuration'}
            </Button>
            {settings?.isConfigured ? (
              <Button type="button" variant="ghost" onClick={() => setClearOpen(true)}>
                Remove
              </Button>
            ) : null}
          </div>
        </form>
      </div>
      <ConfirmationModal
        open={clearOpen}
        onClose={() => setClearOpen(false)}
        title="Remove Gmail configuration"
        message="Encrypted credentials will be deleted from this account."
        confirmLabel="Remove"
        danger
        onConfirm={async () => {
          const { emailSettings } = await deleteEmailSettings()
          setSettings(emailSettings)
          notify('Email settings removed')
        }}
      />
    </div>
  )
}
