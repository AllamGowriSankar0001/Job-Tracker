import { useState } from 'react'
import { Outlet } from 'react-router-dom'
import { BriefcaseBusiness, Menu } from 'lucide-react'
import { AppSidebar } from './AppSidebar'
import { cn } from '@/lib/cn'
import { Button } from '@/components/common/Button'

export function AppLayout() {
  const [collapsed, setCollapsed] = useState(false)
  const [mobileOpen, setMobileOpen] = useState(false)

  return (
    <div className="min-h-svh">
      <AppSidebar
        collapsed={collapsed}
        onToggle={() => setCollapsed((c) => !c)}
        mobileOpen={mobileOpen}
        onMobileClose={() => setMobileOpen(false)}
      />
      <div className={cn('min-h-svh transition-[padding] duration-200', collapsed ? 'lg:pl-[var(--sidebar-collapsed)]' : 'lg:pl-[var(--sidebar-width)]')}>
        <header className="glass-panel sticky top-0 z-30 flex h-14 items-center gap-3 px-3 lg:hidden">
          <Button variant="ghost" size="sm" aria-label="Open menu" className="!h-11 !w-11 !p-0" onClick={() => setMobileOpen(true)}>
            <Menu size={20} />
          </Button>
          <div className="flex items-center gap-2">
            <span className="flex h-8 w-8 items-center justify-center rounded-lg bg-[var(--primary)] text-[var(--primary-fg)]">
              <BriefcaseBusiness size={16} />
            </span>
            <p className="text-sm font-bold text-[var(--text-h)]">Job Tracker</p>
          </div>
        </header>
        <main className="mx-auto max-w-7xl px-3 py-5 pb-10 sm:px-6 sm:py-7">
          <Outlet />
        </main>
      </div>
    </div>
  )
}
