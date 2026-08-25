import { useState } from 'react'
import { Link } from 'react-router-dom'
import {
  BriefcaseBusiness,
  CalendarClock,
  LayoutDashboard,
  ShieldCheck,
  Menu,
  X,
  FileText,
  Bell,
  Lock,
  CheckCircle2,
  ArrowRight,
  Building2,
  Send,
  History,
  UserRound,
} from 'lucide-react'
import { useAuth } from '@/context/AuthContext'
import { Button } from '@/components/common/Button'

const NAV_LINKS = [
  { href: '#how', label: 'How it works' },
  { href: '#features', label: 'Features' },
  { href: '#pipeline', label: 'Pipeline' },
  { href: '#outreach', label: 'Outreach' },
  { href: '#security', label: 'Security' },
  { href: '#faq', label: 'FAQ' },
]

const STATS = [
  { value: '9', label: 'Application statuses' },
  { value: '1', label: 'Private workspace' },
  { value: '0', label: 'Shared job data' },
]

const STEPS = [
  {
    n: '01',
    title: 'Create your account',
    text: 'Register with email and a strong password. Your applications, interviews, and emails stay scoped to you.',
  },
  {
    n: '02',
    title: 'Save or log a job',
    text: 'Add a role before you apply, or record one you already submitted — company, title, URL, recruiter, salary, and notes.',
  },
  {
    n: '03',
    title: 'Move it through the pipeline',
    text: 'Update status from saved → applied → screening → interview → offer. History is kept, never overwritten.',
  },
  {
    n: '04',
    title: 'Follow up and send outreach',
    text: 'Schedule follow-ups, log interview rounds, and send personalized cold emails from templates when you are ready.',
  },
]

const FEATURES = [
  {
    icon: LayoutDashboard,
    title: 'Pipeline dashboard',
    text: 'Counts for every stage, upcoming interviews, follow-ups, recent applications, and recent emails on one screen.',
  },
  {
    icon: Building2,
    title: 'Application records',
    text: 'Company, job posting URL, source, location, salary band, recruiter contact, tags, and notes in a structured record.',
  },
  {
    icon: CalendarClock,
    title: 'Interview rounds',
    text: 'Round number, type, date, duration, meeting link, interviewer, status, notes, and feedback — per application.',
  },
  {
    icon: Bell,
    title: 'Follow-up reminders',
    text: 'Set a follow-up date and note. The dashboard surfaces today, upcoming, and overdue follow-ups.',
  },
  {
    icon: FileText,
    title: 'Email templates',
    text: 'Reusable subject and body with variables like {{recipientName}}, {{companyName}}, and {{jobTitle}}.',
  },
  {
    icon: Send,
    title: 'Cold email composer',
    text: 'Pick a related job, fill the recipient, preview variables, send a test to yourself, then send for real.',
  },
  {
    icon: History,
    title: 'Send history',
    text: 'Every draft, sent, and failed email is stored with subject, recipient, company, and timestamp.',
  },
  {
    icon: UserRound,
    title: 'Profile & Gmail setup',
    text: 'Store LinkedIn and portfolio URLs for templates. Connect Gmail with an App Password — encrypted at rest.',
  },
]

const PIPELINE = [
  { name: 'Saved', detail: 'Roles you are interested in before applying.' },
  { name: 'Applied', detail: 'Submitted — posting URL and applied date kept.' },
  { name: 'Screening', detail: 'Recruiter or HR screen in progress.' },
  { name: 'Interview', detail: 'Rounds scheduled or completed.' },
  { name: 'Offer', detail: 'Written or verbal offer to review.' },
  { name: 'Accepted', detail: 'You took the role. Search can pause.' },
]

const TERMINAL = [
  { name: 'Rejected', detail: 'Closed with a note in status history.' },
  { name: 'Withdrawn', detail: 'You stepped away from the process.' },
  { name: 'No response', detail: 'Silence after applying or follow-up.' },
]

const SECURITY = [
  {
    icon: Lock,
    title: 'Password hashing',
    text: 'Account passwords are hashed with bcrypt. The API never returns password hashes.',
  },
  {
    icon: ShieldCheck,
    title: 'Encrypted Gmail credentials',
    text: 'App Passwords are encrypted with AES-256-GCM before MongoDB. They are never sent back to the browser.',
  },
  {
    icon: CheckCircle2,
    title: 'Per-user isolation',
    text: 'Every application, interview, template, and email query is scoped to the signed-in user.',
  },
  {
    icon: Bell,
    title: 'Login protections',
    text: 'Email-only sign-in, length limits, rate limiting, and security headers on API responses.',
  },
]

const FAQS = [
  {
    q: 'Is this only for people who already applied?',
    a: 'No. You can save jobs you are interested in with status “saved”, then move them to applied when you submit.',
  },
  {
    q: 'Do I need Gmail to use the tracker?',
    a: 'No. Applications, interviews, and follow-ups work without email. Gmail is only required if you send cold emails from the app.',
  },
  {
    q: 'Will you store my normal Gmail password?',
    a: 'Never. Use a Google App Password after 2-Step Verification. It is encrypted on the server and never shown again in the UI.',
  },
  {
    q: 'Can someone else see my applications?',
    a: 'No. Records are tied to your account. Another user’s IDs cannot load your jobs, interviews, templates, or email history.',
  },
  {
    q: 'Does the app send emails automatically?',
    a: 'No. Emails send only when you click send. You can save drafts and send a test to your own configured address first.',
  },
  {
    q: 'Is there a bulk-send campaign tool?',
    a: 'Not in this version. Architecture is ready for later bulk sends, but the first version is one personalized email at a time, with a rate limit.',
  },
]

export function LandingPage() {
  const { user } = useAuth()
  const [open, setOpen] = useState(false)
  const [openFaq, setOpenFaq] = useState<number | null>(0)
  const primaryTo = user ? '/dashboard' : '/login'
  const primaryLabel = user ? 'Open dashboard' : 'Log in'

  function closeMenu() {
    setOpen(false)
  }

  return (
    <div className="min-h-svh">
      <header className="sticky top-0 z-40 border-b border-[var(--border)] bg-[var(--surface)]/90 backdrop-blur">
        <div className="mx-auto flex h-16 max-w-6xl items-center justify-between gap-4 px-4">
          <Link to="/" className="flex shrink-0 items-center gap-2 font-bold text-[var(--text-h)]">
            <span className="flex h-9 w-9 items-center justify-center rounded-xl bg-[var(--primary)] text-[var(--primary-fg)]">
              <BriefcaseBusiness size={18} />
            </span>
            Job Tracker
          </Link>
          <nav className="hidden items-center gap-5 text-sm font-semibold text-[var(--text)] lg:flex">
            {NAV_LINKS.map((l) => (
              <a key={l.href} href={l.href} className="hover:text-[var(--text-h)]">
                {l.label}
              </a>
            ))}
            {user ? (
              <Link to="/dashboard" className="hover:text-[var(--text-h)]">
                Dashboard
              </Link>
            ) : (
              <Link to="/login" className="hover:text-[var(--text-h)]">
                Login
              </Link>
            )}
            <Link to={user ? '/dashboard' : '/register'}>
              <Button size="sm">{user ? 'Go to app' : 'Get started'}</Button>
            </Link>
          </nav>
          <button
            type="button"
            className="inline-flex h-10 w-10 items-center justify-center rounded-lg lg:hidden"
            aria-label={open ? 'Close menu' : 'Open menu'}
            onClick={() => setOpen((v) => !v)}
          >
            {open ? <X size={20} /> : <Menu size={20} />}
          </button>
        </div>
        {open ? (
          <div className="border-t border-[var(--border)] px-4 py-3 lg:hidden">
            <div className="flex flex-col gap-3 text-sm font-semibold">
              {NAV_LINKS.map((l) => (
                <a key={l.href} href={l.href} onClick={closeMenu}>
                  {l.label}
                </a>
              ))}
              <Link to="/login" onClick={closeMenu}>
                Login
              </Link>
              <Link to={user ? '/dashboard' : '/register'} onClick={closeMenu}>
                {user ? 'Dashboard' : 'Get started'}
              </Link>
            </div>
          </div>
        ) : null}
      </header>

      <main>
        <section className="mx-auto grid max-w-6xl items-center gap-10 px-4 py-16 lg:grid-cols-2 lg:py-24">
          <div>
            <p className="text-xs font-semibold uppercase tracking-[0.14em] text-[var(--primary)]">Job search workspace</p>
            <h1 className="mt-3 text-4xl font-bold tracking-tight text-[var(--text-h)] sm:text-5xl lg:text-[3.25rem] lg:leading-[1.15]">
              Track every application. Send every cold email. Miss fewer follow-ups.
            </h1>
            <p className="mt-5 max-w-xl text-base leading-relaxed text-[var(--text-muted)] sm:text-lg">
              Spreadsheets lose interview dates. Inboxes bury recruiter threads. Job Tracker is a private MERN workspace for the full loop: save roles, move status, log rounds, and send Gmail outreach when you choose to.
            </p>
            <div className="mt-8 flex flex-wrap gap-3">
              <Link to={primaryTo}>
                <Button size="lg">{primaryLabel}</Button>
              </Link>
              {!user ? (
                <Link to="/register">
                  <Button variant="outline" size="lg">
                    Create free account
                  </Button>
                </Link>
              ) : null}
            </div>
            <div className="mt-10 grid max-w-lg grid-cols-3 gap-4">
              {STATS.map((s) => (
                <div key={s.label}>
                  <p className="text-2xl font-bold text-[var(--text-h)]">{s.value}</p>
                  <p className="mt-1 text-xs text-[var(--text-muted)]">{s.label}</p>
                </div>
              ))}
            </div>
          </div>
          <div className="card p-5 shadow-[var(--shadow-md)] sm:p-6">
            <p className="text-xs font-semibold uppercase tracking-wide text-[var(--text-muted)]">Live pipeline preview</p>
            <div className="mt-4 flex flex-wrap gap-2">
              {PIPELINE.map((s) => (
                <span key={s.name} className="rounded-full bg-[var(--primary-soft)] px-3 py-1 text-xs font-semibold text-[var(--primary)]">
                  {s.name}
                </span>
              ))}
            </div>
            <div className="mt-5 space-y-3">
              {[
                ['Acme Labs', 'SDET · Remote', 'Interview', 'Round 2 · Fri 10:00'],
                ['Northwind', 'QA Engineer · Hybrid', 'Applied', 'Follow up 25 Aug'],
                ['Globex', 'Test Analyst · Bengaluru', 'Saved', 'Job URL saved'],
                ['Initech', 'Automation Engineer', 'Screening', 'HR call logged'],
              ].map(([company, role, status, meta]) => (
                <div key={company} className="rounded-[var(--radius-sm)] border border-[var(--border)] bg-[var(--bg)] px-3 py-3">
                  <div className="flex items-start justify-between gap-3">
                    <div>
                      <p className="text-sm font-semibold text-[var(--text-h)]">{company}</p>
                      <p className="text-xs text-[var(--text-muted)]">{role}</p>
                    </div>
                    <span className="shrink-0 text-xs font-semibold text-[var(--primary)]">{status}</span>
                  </div>
                  <p className="mt-2 text-[11px] text-[var(--text-muted)]">{meta}</p>
                </div>
              ))}
            </div>
          </div>
        </section>

        <section className="border-y border-[var(--border)] bg-[var(--surface)]">
          <div className="mx-auto max-w-6xl px-4 py-16">
            <h2 className="text-2xl font-bold text-[var(--text-h)] sm:text-3xl">The job search is a system, not a spreadsheet cell</h2>
            <p className="mt-3 max-w-3xl text-sm leading-relaxed text-[var(--text-muted)] sm:text-base">
              Most people mix Notion, Excel, Gmail, and calendar invites. Dates drift. You forget who you emailed. Status lives in your head. This product is opinionated: one application record, one status history, interviews as their own objects, and cold emails that can attach to a company or a job.
            </p>
            <div className="mt-8 grid gap-4 md:grid-cols-3">
              {[
                ['Scattered tools', 'Tabs and files for the same search. Easy to lose the posting URL or the last recruiter name.'],
                ['Silent pipelines', 'Applied and never followed up. Interviews with no round notes. Offers with no timeline.'],
                ['Risky outreach', 'Pasting Gmail passwords into random tools, or sending untracked messages with no history.'],
              ].map(([title, text]) => (
                <div key={title} className="rounded-[var(--radius)] border border-[var(--border)] bg-[var(--bg)] p-5">
                  <h3 className="font-semibold text-[var(--text-h)]">{title}</h3>
                  <p className="mt-2 text-sm leading-relaxed text-[var(--text-muted)]">{text}</p>
                </div>
              ))}
            </div>
          </div>
        </section>

        <section id="how" className="mx-auto max-w-6xl px-4 py-16 lg:py-20">
          <p className="text-xs font-semibold uppercase tracking-[0.14em] text-[var(--primary)]">How it works</p>
          <h2 className="mt-2 text-2xl font-bold text-[var(--text-h)] sm:text-3xl">Four steps from interest to offer</h2>
          <div className="mt-10 grid gap-6 md:grid-cols-2">
            {STEPS.map((s) => (
              <div key={s.n} className="card p-6">
                <p className="text-sm font-bold text-[var(--primary)]">{s.n}</p>
                <h3 className="mt-2 text-lg font-semibold text-[var(--text-h)]">{s.title}</h3>
                <p className="mt-2 text-sm leading-relaxed text-[var(--text-muted)]">{s.text}</p>
              </div>
            ))}
          </div>
        </section>

        <section id="features" className="border-y border-[var(--border)] bg-[var(--surface)]">
          <div className="mx-auto max-w-6xl px-4 py-16 lg:py-20">
            <p className="text-xs font-semibold uppercase tracking-[0.14em] text-[var(--primary)]">Product</p>
            <h2 className="mt-2 text-2xl font-bold text-[var(--text-h)] sm:text-3xl">Built for the whole search loop</h2>
            <p className="mt-3 max-w-2xl text-sm text-[var(--text-muted)]">
              Dashboard, applications, interviews, templates, composer, history, profile, and Gmail settings — not a single kanban dump.
            </p>
            <div className="mt-10 grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
              {FEATURES.map((f) => (
                <div key={f.title} className="card p-5">
                  <f.icon className="text-[var(--primary)]" size={22} />
                  <h3 className="mt-3 text-sm font-semibold text-[var(--text-h)]">{f.title}</h3>
                  <p className="mt-2 text-sm leading-relaxed text-[var(--text-muted)]">{f.text}</p>
                </div>
              ))}
            </div>
          </div>
        </section>

        <section id="pipeline" className="mx-auto max-w-6xl px-4 py-16 lg:py-20">
          <p className="text-xs font-semibold uppercase tracking-[0.14em] text-[var(--primary)]">Status pipeline</p>
          <h2 className="mt-2 text-2xl font-bold text-[var(--text-h)] sm:text-3xl">Move forward without losing history</h2>
          <p className="mt-3 max-w-2xl text-sm text-[var(--text-muted)]">
            Change status manually. Each change appends to status history with an optional note — previous states stay.
          </p>
          <ol className="mt-10 space-y-3">
            {PIPELINE.map((s, i) => (
              <li key={s.name} className="card flex flex-col gap-1 p-4 sm:flex-row sm:items-center sm:gap-6">
                <span className="w-28 shrink-0 text-sm font-bold text-[var(--primary)]">
                  {i + 1}. {s.name}
                </span>
                <span className="text-sm text-[var(--text-muted)]">{s.detail}</span>
                {i < PIPELINE.length - 1 ? (
                  <ArrowRight className="ml-auto hidden text-[var(--border-strong)] sm:block" size={16} />
                ) : null}
              </li>
            ))}
          </ol>
          <h3 className="mt-10 text-base font-semibold text-[var(--text-h)]">Terminal states</h3>
          <div className="mt-4 grid gap-3 md:grid-cols-3">
            {TERMINAL.map((s) => (
              <div key={s.name} className="rounded-[var(--radius)] border border-[var(--border)] bg-[var(--bg)] p-4">
                <p className="font-semibold text-[var(--text-h)]">{s.name}</p>
                <p className="mt-1 text-sm text-[var(--text-muted)]">{s.detail}</p>
              </div>
            ))}
          </div>
        </section>

        <section id="outreach" className="border-y border-[var(--border)] bg-[var(--surface)]">
          <div className="mx-auto grid max-w-6xl items-start gap-10 px-4 py-16 lg:grid-cols-2 lg:py-20">
            <div>
              <p className="text-xs font-semibold uppercase tracking-[0.14em] text-[var(--primary)]">Cold email</p>
              <h2 className="mt-2 text-2xl font-bold text-[var(--text-h)] sm:text-3xl">Outreach that stays attached to the job</h2>
              <p className="mt-3 text-sm leading-relaxed text-[var(--text-muted)]">
                Compose from a template, link an application, send through your Gmail via App Password, and keep a record if SMTP succeeds or fails. Rate limits reduce accidental bursts.
              </p>
              <ul className="mt-6 space-y-3 text-sm text-[var(--text)]">
                <li className="flex gap-2">
                  <CheckCircle2 className="mt-0.5 shrink-0 text-[var(--primary)]" size={16} />
                  Variables replaced from your profile and the selected job
                </li>
                <li className="flex gap-2">
                  <CheckCircle2 className="mt-0.5 shrink-0 text-[var(--primary)]" size={16} />
                  Test send to your configured address before the real message
                </li>
                <li className="flex gap-2">
                  <CheckCircle2 className="mt-0.5 shrink-0 text-[var(--primary)]" size={16} />
                  Failed sends store a sanitized error — never credentials
                </li>
              </ul>
              <div className="mt-8">
                <Link to={user ? '/cold-emails' : '/register'}>
                  <Button>Start outreach</Button>
                </Link>
              </div>
            </div>
            <div className="card p-5 font-mono text-xs leading-relaxed text-[var(--text)] sm:p-6">
              <p className="text-[11px] font-semibold uppercase tracking-wide text-[var(--text-muted)]">Template preview</p>
              <p className="mt-4 font-sans text-sm font-semibold text-[var(--text-h)]">
                Application for QA Engineer — Your Name
              </p>
              <p className="mt-4 whitespace-pre-wrap font-sans text-sm leading-relaxed">
                {`Hello Priya,

I’m reaching out regarding opportunities at Northwind.

I would be glad to share my background and discuss how I could contribute to your team.

Regards,
Your Name`}
              </p>
            </div>
          </div>
        </section>

        <section id="security" className="mx-auto max-w-6xl px-4 py-16 lg:py-20">
          <p className="text-xs font-semibold uppercase tracking-[0.14em] text-[var(--primary)]">Security</p>
          <h2 className="mt-2 text-2xl font-bold text-[var(--text-h)] sm:text-3xl">Your search data is not a shared board</h2>
          <p className="mt-3 max-w-2xl text-sm text-[var(--text-muted)]">
            Designed so another account cannot read your jobs, and so Gmail App Passwords never live in localStorage or API responses.
          </p>
          <div className="mt-10 grid gap-4 md:grid-cols-2">
            {SECURITY.map((s) => (
              <div key={s.title} className="card p-5">
                <s.icon className="text-[var(--primary)]" size={22} />
                <h3 className="mt-3 font-semibold text-[var(--text-h)]">{s.title}</h3>
                <p className="mt-2 text-sm leading-relaxed text-[var(--text-muted)]">{s.text}</p>
              </div>
            ))}
          </div>
          <div className="mt-8 flex flex-wrap gap-3">
            <Link to="/login">
              <Button>Login</Button>
            </Link>
            <Link to="/register">
              <Button variant="outline">Create account</Button>
            </Link>
          </div>
        </section>

        <section id="faq" className="border-t border-[var(--border)] bg-[var(--surface)]">
          <div className="mx-auto max-w-6xl px-4 py-16 lg:py-20">
            <h2 className="text-2xl font-bold text-[var(--text-h)] sm:text-3xl">Frequently asked questions</h2>
            <div className="mt-8 divide-y divide-[var(--border)] rounded-[var(--radius)] border border-[var(--border)] bg-[var(--bg-elevated)]">
              {FAQS.map((item, i) => {
                const expanded = openFaq === i
                return (
                  <div key={item.q}>
                    <button
                      type="button"
                      className="flex w-full items-center justify-between gap-4 px-4 py-4 text-left text-sm font-semibold text-[var(--text-h)] sm:px-5"
                      aria-expanded={expanded}
                      onClick={() => setOpenFaq(expanded ? null : i)}
                    >
                      {item.q}
                      <span className="text-[var(--text-muted)]">{expanded ? '−' : '+'}</span>
                    </button>
                    {expanded ? (
                      <p className="px-4 pb-4 text-sm leading-relaxed text-[var(--text-muted)] sm:px-5">{item.a}</p>
                    ) : null}
                  </div>
                )
              })}
            </div>
          </div>
        </section>

        <section className="mx-auto max-w-6xl px-4 py-16">
          <div className="card bg-[var(--primary)] px-6 py-10 text-[var(--primary-fg)] sm:px-10">
            <h2 className="text-2xl font-bold sm:text-3xl">Ready to run a cleaner search?</h2>
            <p className="mt-3 max-w-xl text-sm opacity-90">
              Log in if you already have an account. Create one if you are starting this week’s applications.
            </p>
            <div className="mt-6 flex flex-wrap gap-3">
              <Link to="/login">
                <Button className="!bg-white !text-[var(--primary)] hover:!bg-[var(--primary-soft)]">Login</Button>
              </Link>
              <Link to="/register">
                <Button variant="outline" className="!border-white/40 !bg-transparent !text-white hover:!bg-white/10">
                  Get started
                </Button>
              </Link>
            </div>
          </div>
        </section>
      </main>

      <footer className="border-t border-[var(--border)]">
        <div className="mx-auto flex max-w-6xl flex-col gap-4 px-4 py-8 text-sm text-[var(--text-muted)] sm:flex-row sm:items-center sm:justify-between">
          <p>Job Tracker — applications, interviews, and cold email in one place.</p>
          <div className="flex gap-4 font-semibold">
            <Link to="/login" className="hover:text-[var(--text-h)]">
              Login
            </Link>
            <Link to="/register" className="hover:text-[var(--text-h)]">
              Register
            </Link>
          </div>
        </div>
      </footer>
    </div>
  )
}
