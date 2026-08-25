import { NavLink, useNavigate } from 'react-router-dom'
import {
  LayoutDashboard,
  Briefcase,
  CalendarClock,
  Mail,
  FileText,
  Settings,
  UserRound,
  LogOut,
  ChevronLeft,
  ChevronRight,
  BriefcaseBusiness,
} from 'lucide-react'
import { cn } from '@/lib/cn'
import { useAuth } from '@/context/AuthContext'
import { Button } from '@/components/common/Button'

const NAV = [
  { to: '/dashboard', label: 'Dashboard', icon: LayoutDashboard },
  { to: '/applications', label: 'Applications', icon: Briefcase },
  { to: '/interviews', label: 'Interviews', icon: CalendarClock },
  { to: '/cold-emails', label: 'Cold Emails', icon: Mail },
  { to: '/email-templates', label: 'Email Templates', icon: FileText },
  { to: '/email-settings', label: 'Email Settings', icon: Settings },
  { to: '/profile', label: 'Profile', icon: UserRound },
]

export function AppSidebar({
  collapsed,
  onToggle,
  mobileOpen,
  onMobileClose,
}: {
  collapsed: boolean
  onToggle: () => void
  mobileOpen?: boolean
  onMobileClose?: () => void
}) {
  const { user, logout } = useAuth()
  const navigate = useNavigate()

  return (
    <>
      {mobileOpen ? (
        <button
          type="button"
          className="fixed inset-0 z-40 bg-slate-950/45 lg:hidden"
          aria-label="Close navigation"
          onClick={onMobileClose}
        />
      ) : null}
      <aside
        className={cn(
          'fixed inset-y-0 left-0 z-50 flex flex-col border-r border-[var(--border)] bg-[var(--surface)]/95 shadow-[var(--shadow-sm)] backdrop-blur-md transition-[width,transform] duration-200',
          collapsed ? 'w-[var(--sidebar-collapsed)]' : 'w-[var(--sidebar-width)]',
          'max-lg:w-[min(292px,90vw)]',
          mobileOpen ? 'max-lg:translate-x-0' : 'max-lg:-translate-x-full',
          'lg:translate-x-0',
        )}
      >
        <div className={cn('flex h-[4.25rem] items-center gap-3 border-b border-[var(--border)] px-3.5', collapsed && 'lg:justify-center')}>
          <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-[var(--primary)] text-[var(--primary-fg)]">
            <BriefcaseBusiness size={18} />
          </div>
          {!collapsed || mobileOpen ? (
            <div className={cn('min-w-0', collapsed && 'lg:hidden')}>
              <p className="truncate text-sm font-bold text-[var(--text-h)]">Job Tracker</p>
              <p className="truncate text-[11px] text-[var(--text-muted)]">Applications & outreach</p>
            </div>
          ) : null}
        </div>
        <nav className="flex-1 space-y-1 overflow-y-auto p-2">
          {NAV.map((item) => (
            <NavLink
              key={item.to}
              to={item.to}
              end={item.to === '/dashboard'}
              onClick={onMobileClose}
              className={({ isActive }) =>
                cn(
                  'flex items-center gap-3 rounded-[var(--radius-sm)] px-3 py-2.5 text-sm font-medium',
                  collapsed && 'lg:justify-center lg:px-2',
                  isActive
                    ? 'bg-[var(--primary-soft)] text-[var(--primary)]'
                    : 'text-[var(--text)] hover:bg-[var(--bg)]',
                )
              }
            >
              <item.icon size={18} />
              <span className={cn(collapsed && 'lg:hidden')}>{item.label}</span>
            </NavLink>
          ))}
        </nav>
        <div className="border-t border-[var(--border)] p-2">
          <div className={cn('mb-2 truncate px-3 text-xs text-[var(--text-muted)]', collapsed && 'lg:hidden')}>
            {user?.email}
          </div>
          <Button
            variant="ghost"
            className="w-full justify-start"
            onClick={() => {
              logout()
              navigate('/login')
            }}
          >
            <LogOut size={16} />
            <span className={cn(collapsed && 'lg:hidden')}>Logout</span>
          </Button>
          <Button variant="ghost" className="mt-1 hidden w-full lg:inline-flex" onClick={onToggle}>
            {collapsed ? <ChevronRight size={16} /> : <ChevronLeft size={16} />}
            <span className={cn(collapsed && 'lg:hidden')}>Collapse</span>
          </Button>
        </div>
      </aside>
    </>
  )
}
