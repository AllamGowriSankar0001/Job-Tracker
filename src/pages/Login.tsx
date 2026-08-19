import { useState, type ReactNode } from 'react'
import { Link, Navigate, useNavigate } from 'react-router-dom'
import { BriefcaseBusiness } from 'lucide-react'
import { useAuth } from '@/context/AuthContext'
import { ApiError } from '@/services/api'
import { Field, Input } from '@/components/common/FormField'
import { Button } from '@/components/common/Button'

function AuthShell({ title, subtitle, children, footer }: { title: string; subtitle: string; children: ReactNode; footer: ReactNode }) {
  return (
    <div className="relative flex min-h-svh items-center justify-center px-4 py-10">
      <div className="card relative w-full max-w-md p-6 shadow-[var(--shadow-md)] sm:p-8">
        <div className="mb-7 flex flex-col items-center text-center">
          <div className="mb-4 flex h-14 w-14 items-center justify-center rounded-2xl bg-[var(--primary)] text-[var(--primary-fg)]">
            <BriefcaseBusiness size={26} />
          </div>
          <p className="text-xs font-semibold uppercase tracking-[0.1em] text-[var(--primary)]">Job Tracker</p>
          <h1 className="mt-2 text-2xl font-bold text-[var(--text-h)]">{title}</h1>
          <p className="mt-1.5 text-sm text-[var(--text-muted)]">{subtitle}</p>
        </div>
        {children}
        <div className="mt-6 text-center text-sm text-[var(--text-muted)]">{footer}</div>
      </div>
    </div>
  )
}

export function LoginPage() {
  const { user, loading, login } = useAuth()
  const navigate = useNavigate()
  const [email, setEmail] = useState('')
  const [password, setPassword] = useState('')
  const [error, setError] = useState('')
  const [submitting, setSubmitting] = useState(false)

  if (!loading && user) return <Navigate to="/" replace />

  return (
    <AuthShell
      title="Welcome back"
      subtitle="Sign in to manage applications and outreach."
      footer={
        <>
          New here?{' '}
          <Link to="/register" className="font-semibold text-[var(--primary)] hover:underline">
            Create an account
          </Link>
        </>
      }
    >
      <form
        className="flex flex-col gap-4"
        onSubmit={async (e) => {
          e.preventDefault()
          setError('')
          setSubmitting(true)
          try {
            await login(email.trim(), password)
            navigate('/', { replace: true })
          } catch (err) {
            setError(err instanceof ApiError ? err.message : 'Could not sign in')
          } finally {
            setSubmitting(false)
          }
        }}
      >
        <Field label="Email" id="login-email">
          <Input id="login-email" type="email" value={email} onChange={(e) => setEmail(e.target.value)} required />
        </Field>
        <Field label="Password" id="login-password">
          <Input id="login-password" type="password" value={password} onChange={(e) => setPassword(e.target.value)} required />
        </Field>
        {error ? <p className="rounded-[var(--radius-sm)] bg-[var(--danger-soft)] px-3 py-2 text-sm text-[var(--danger)]">{error}</p> : null}
        <Button type="submit" disabled={submitting} className="w-full">
          {submitting ? 'Signing in…' : 'Sign in'}
        </Button>
      </form>
    </AuthShell>
  )
}

export function RegisterPage() {
  const { user, loading, register } = useAuth()
  const navigate = useNavigate()
  const [name, setName] = useState('')
  const [email, setEmail] = useState('')
  const [password, setPassword] = useState('')
  const [confirm, setConfirm] = useState('')
  const [error, setError] = useState('')
  const [submitting, setSubmitting] = useState(false)

  if (!loading && user) return <Navigate to="/" replace />

  return (
    <AuthShell
      title="Create your account"
      subtitle="Your jobs and emails stay private to this account."
      footer={
        <>
          Already have an account?{' '}
          <Link to="/login" className="font-semibold text-[var(--primary)] hover:underline">
            Sign in
          </Link>
        </>
      }
    >
      <form
        className="flex flex-col gap-4"
        onSubmit={async (e) => {
          e.preventDefault()
          setError('')
          if (password !== confirm) {
            setError('Passwords do not match')
            return
          }
          setSubmitting(true)
          try {
            await register(name.trim(), email.trim(), password)
            navigate('/', { replace: true })
          } catch (err) {
            setError(err instanceof ApiError ? err.message : 'Could not create account')
          } finally {
            setSubmitting(false)
          }
        }}
      >
        <Field label="Name" id="reg-name">
          <Input id="reg-name" value={name} onChange={(e) => setName(e.target.value)} required />
        </Field>
        <Field label="Email" id="reg-email">
          <Input id="reg-email" type="email" value={email} onChange={(e) => setEmail(e.target.value)} required />
        </Field>
        <Field label="Password" id="reg-password" hint="At least 6 characters">
          <Input id="reg-password" type="password" value={password} onChange={(e) => setPassword(e.target.value)} required />
        </Field>
        <Field label="Confirm password" id="reg-confirm">
          <Input id="reg-confirm" type="password" value={confirm} onChange={(e) => setConfirm(e.target.value)} required />
        </Field>
        {error ? <p className="rounded-[var(--radius-sm)] bg-[var(--danger-soft)] px-3 py-2 text-sm text-[var(--danger)]">{error}</p> : null}
        <Button type="submit" disabled={submitting} className="w-full">
          {submitting ? 'Creating…' : 'Create account'}
        </Button>
      </form>
    </AuthShell>
  )
}
