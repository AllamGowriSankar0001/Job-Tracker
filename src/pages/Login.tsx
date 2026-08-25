import { useMemo, useState, type FormEvent, type ReactNode } from 'react'
import { Link, Navigate, useNavigate } from 'react-router-dom'
import { BriefcaseBusiness, ShieldCheck } from 'lucide-react'
import { useAuth } from '@/context/AuthContext'
import { ApiError } from '@/services/api'
import { Field, Input } from '@/components/common/FormField'
import { Button } from '@/components/common/Button'
import { PasswordInput } from '@/components/common/PasswordInput'
import {
  EMAIL_MAX,
  NAME_MAX,
  PASSWORD_MAX,
  PASSWORD_MIN,
  sanitizeEmailInput,
  sanitizeNameInput,
  sanitizePasswordInput,
  validateEmailField,
  validateNameField,
  validatePasswordField,
} from '@/lib/authValidation'

function AuthShell({
  title,
  subtitle,
  children,
  footer,
}: {
  title: string
  subtitle: string
  children: ReactNode
  footer: ReactNode
}) {
  return (
    <div className="relative min-h-svh overflow-hidden">
      <div
        className="pointer-events-none absolute inset-0"
        style={{
          background:
            'radial-gradient(900px 420px at 10% -10%, rgb(15 118 110 / 0.16), transparent 55%), radial-gradient(700px 360px at 100% 0%, rgb(15 23 42 / 0.06), transparent 50%)',
        }}
      />
      <header className="relative z-10 mx-auto flex w-full max-w-6xl items-center justify-between px-4 py-5">
        <Link to="/" className="flex items-center gap-2 font-bold text-[var(--text-h)]">
          <span className="flex h-9 w-9 items-center justify-center rounded-xl bg-[var(--primary)] text-[var(--primary-fg)]">
            <BriefcaseBusiness size={18} />
          </span>
          Job Tracker
        </Link>
        <Link to="/" className="text-sm font-semibold text-[var(--text-muted)] hover:text-[var(--text-h)]">
          Back to home
        </Link>
      </header>
      <div className="relative z-10 mx-auto grid min-h-[calc(100svh-5.5rem)] w-full max-w-6xl items-center gap-10 px-4 pb-10 lg:grid-cols-2">
        <div className="hidden lg:block">
          <p className="text-xs font-semibold uppercase tracking-[0.14em] text-[var(--primary)]">Secure access</p>
          <h2 className="mt-3 max-w-md text-4xl font-bold tracking-tight text-[var(--text-h)]">
            Keep your job search private and organized.
          </h2>
          <p className="mt-4 max-w-md text-sm leading-relaxed text-[var(--text-muted)]">
            Accounts are isolated, passwords are hashed, and Gmail app passwords stay encrypted on the server.
          </p>
          <ul className="mt-8 space-y-3 text-sm text-[var(--text)]">
            <li className="flex items-center gap-2">
              <ShieldCheck size={16} className="text-[var(--primary)]" /> Email-only sign in
            </li>
            <li className="flex items-center gap-2">
              <ShieldCheck size={16} className="text-[var(--primary)]" /> Length-limited, validated inputs
            </li>
            <li className="flex items-center gap-2">
              <ShieldCheck size={16} className="text-[var(--primary)]" /> Rate-limited login attempts
            </li>
          </ul>
        </div>
        <div className="card mx-auto w-full max-w-md p-6 shadow-[var(--shadow-md)] sm:p-8">
          <p className="text-xs font-semibold uppercase tracking-[0.1em] text-[var(--primary)]">Job Tracker</p>
          <h1 className="mt-2 text-2xl font-bold text-[var(--text-h)]">{title}</h1>
          <p className="mt-1.5 text-sm text-[var(--text-muted)]">{subtitle}</p>
          <div className="mt-6">{children}</div>
          <div className="mt-6 text-center text-sm text-[var(--text-muted)]">{footer}</div>
        </div>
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
  const [fieldErrors, setFieldErrors] = useState<{ email?: string; password?: string }>({})
  const [submitting, setSubmitting] = useState(false)
  const [touched, setTouched] = useState({ email: false, password: false })

  const emailError = useMemo(() => validateEmailField(email), [email])
  const passwordError = useMemo(() => validatePasswordField(password), [password])
  const canSubmit = !emailError && !passwordError && !submitting

  if (!loading && user) return <Navigate to="/dashboard" replace />

  async function onSubmit(e: FormEvent) {
    e.preventDefault()
    setTouched({ email: true, password: true })
    const nextErrors = { email: emailError ?? undefined, password: passwordError ?? undefined }
    setFieldErrors(nextErrors)
    if (nextErrors.email || nextErrors.password) return
    setError('')
    setSubmitting(true)
    try {
      await login(sanitizeEmailInput(email), sanitizePasswordInput(password))
      navigate('/dashboard', { replace: true })
    } catch (err) {
      setError(err instanceof ApiError ? err.message : 'Could not sign in')
    } finally {
      setSubmitting(false)
    }
  }

  return (
    <AuthShell
      title="Welcome back"
      subtitle="Sign in with your email. We’ll never ask for your Gmail password here."
      footer={
        <>
          New here?{' '}
          <Link to="/register" className="font-semibold text-[var(--primary)] hover:underline">
            Create an account
          </Link>
        </>
      }
    >
      <form className="flex flex-col gap-4" onSubmit={onSubmit} autoComplete="on" noValidate>
        <Field label="Email" id="login-email" error={touched.email ? fieldErrors.email || emailError || undefined : undefined}>
          <Input
            id="login-email"
            type="email"
            inputMode="email"
            autoComplete="username"
            spellCheck={false}
            autoCapitalize="none"
            autoCorrect="off"
            maxLength={EMAIL_MAX}
            placeholder="you@example.com"
            value={email}
            onChange={(e) => setEmail(sanitizeEmailInput(e.target.value))}
            onBlur={() => setTouched((t) => ({ ...t, email: true }))}
            required
          />
        </Field>
        <Field
          label="Password"
          id="login-password"
          error={touched.password ? fieldErrors.password || passwordError || undefined : undefined}
        >
          <PasswordInput
            id="login-password"
            value={password}
            onChange={(value) => {
              setPassword(sanitizePasswordInput(value))
              setTouched((t) => ({ ...t, password: true }))
            }}
            autoComplete="current-password"
            maxLength={PASSWORD_MAX}
            invalid={touched.password && Boolean(passwordError)}
          />
        </Field>
        {error ? (
          <p className="rounded-[var(--radius-sm)] bg-[var(--danger-soft)] px-3 py-2 text-sm text-[var(--danger)]" role="alert">
            {error}
          </p>
        ) : null}
        <Button type="submit" disabled={!canSubmit} className="w-full">
          {submitting ? 'Signing in…' : 'Sign in'}
        </Button>
        <p className="text-center text-[11px] text-[var(--text-muted)]">
          Emails up to {EMAIL_MAX} characters. Passwords up to {PASSWORD_MAX} characters.
        </p>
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
  const [touched, setTouched] = useState({ name: false, email: false, password: false, confirm: false })

  const nameError = validateNameField(name)
  const emailError = validateEmailField(email)
  const passwordError = validatePasswordField(password, { isNew: true })
  const confirmError = !confirm ? 'Confirm your password' : password !== confirm ? 'Passwords do not match' : null
  const canSubmit = !nameError && !emailError && !passwordError && !confirmError && !submitting

  if (!loading && user) return <Navigate to="/dashboard" replace />

  return (
    <AuthShell
      title="Create your account"
      subtitle="Use a unique password. Do not reuse your Gmail password."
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
        noValidate
        onSubmit={async (e) => {
          e.preventDefault()
          setTouched({ name: true, email: true, password: true, confirm: true })
          if (!canSubmit) return
          setError('')
          setSubmitting(true)
          try {
            await register(sanitizeNameInput(name).trim(), sanitizeEmailInput(email), sanitizePasswordInput(password))
            navigate('/dashboard', { replace: true })
          } catch (err) {
            setError(err instanceof ApiError ? err.message : 'Could not create account')
          } finally {
            setSubmitting(false)
          }
        }}
      >
        <Field label="Name" id="reg-name" error={touched.name ? nameError || undefined : undefined}>
          <Input
            id="reg-name"
            autoComplete="name"
            maxLength={NAME_MAX}
            value={name}
            onChange={(e) => setName(sanitizeNameInput(e.target.value))}
            onBlur={() => setTouched((t) => ({ ...t, name: true }))}
            required
          />
        </Field>
        <Field label="Email" id="reg-email" error={touched.email ? emailError || undefined : undefined}>
          <Input
            id="reg-email"
            type="email"
            inputMode="email"
            autoComplete="username"
            spellCheck={false}
            autoCapitalize="none"
            maxLength={EMAIL_MAX}
            value={email}
            onChange={(e) => setEmail(sanitizeEmailInput(e.target.value))}
            onBlur={() => setTouched((t) => ({ ...t, email: true }))}
            required
          />
        </Field>
        <Field
          label="Password"
          id="reg-password"
          hint={`At least ${PASSWORD_MIN} characters, with a letter and a number`}
          error={touched.password ? passwordError || undefined : undefined}
        >
          <PasswordInput
            id="reg-password"
            value={password}
            onChange={(value) => setPassword(sanitizePasswordInput(value))}
            autoComplete="new-password"
            maxLength={PASSWORD_MAX}
            invalid={touched.password && Boolean(passwordError)}
          />
        </Field>
        <Field label="Confirm password" id="reg-confirm" error={touched.confirm ? confirmError || undefined : undefined}>
          <PasswordInput
            id="reg-confirm"
            value={confirm}
            onChange={(value) => setConfirm(sanitizePasswordInput(value))}
            autoComplete="new-password"
            maxLength={PASSWORD_MAX}
            invalid={touched.confirm && Boolean(confirmError)}
          />
        </Field>
        {error ? (
          <p className="rounded-[var(--radius-sm)] bg-[var(--danger-soft)] px-3 py-2 text-sm text-[var(--danger)]" role="alert">
            {error}
          </p>
        ) : null}
        <Button type="submit" disabled={!canSubmit} className="w-full">
          {submitting ? 'Creating…' : 'Create account'}
        </Button>
      </form>
    </AuthShell>
  )
}
