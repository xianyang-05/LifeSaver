'use client'

import Link from 'next/link'
import { usePathname } from 'next/navigation'
import { LayoutDashboard, Map, Brain, Cpu, Waves, ChevronLeft, ChevronRight } from 'lucide-react'
import { cn } from '@/lib/utils'
import { useState, useEffect } from 'react'

const navItems = [
  { label: 'Dashboard', href: '/', icon: LayoutDashboard },
  { label: 'Live Map', href: '/live-map', icon: Map },
  { label: 'AI Decision', href: '/ai-decision', icon: Brain },
  { label: 'System', href: '/system', icon: Cpu },
  { label: 'Flood Intelligence', href: '/flood-intelligence', icon: Waves }
]

export function Sidebar() {
  const pathname = usePathname()
  const [collapsed, setCollapsed] = useState(false)

  useEffect(() => {
    setCollapsed(false)
  }, [pathname])

  return (
    <aside className={cn(
      'border-r border-border bg-card flex flex-col transition-all duration-300 ease-in-out relative',
      collapsed ? 'w-16' : 'w-64'
    )}>
      <nav className="flex-1 p-2 space-y-1 pt-4">
        {navItems.map((item) => {
          const isActive = pathname === item.href
          return (
            <Link
              key={item.href}
              href={item.href}
              title={collapsed ? item.label : undefined}
              className={cn(
                'flex items-center gap-3 px-3 py-3 rounded-xl text-sm font-medium transition-all duration-200',
                collapsed ? 'justify-center' : '',
                isActive
                  ? 'bg-primary/10 text-primary glow-border-primary'
                  : 'text-muted-foreground hover:text-foreground hover:bg-secondary'
              )}
            >
              <item.icon className={cn('h-5 w-5 flex-shrink-0', isActive && 'text-primary')} />
              {!collapsed && (
                <>
                  <span>{item.label}</span>
                  {isActive && (
                    <span className="ml-auto h-2 w-2 rounded-full bg-primary animate-status-pulse" />
                  )}
                </>
              )}
            </Link>
          )
        })}
      </nav>

      {!collapsed && (
        <div className="p-3 border-t border-border">
          <div className="rounded-xl bg-secondary p-3">
            <div className="flex items-center gap-2 mb-2">
              <div className="h-2 w-2 rounded-full bg-success animate-status-pulse" />
              <span className="text-xs font-medium text-foreground">System Status</span>
            </div>
            <p className="text-xs text-muted-foreground">All systems operational</p>
            <div className="mt-2 grid grid-cols-2 gap-2 text-xs">
              <div>
                <span className="text-muted-foreground">Uptime</span>
                <p className="font-medium text-foreground">99.8%</p>
              </div>
              <div>
                <span className="text-muted-foreground">Latency</span>
                <p className="font-medium text-foreground">12ms</p>
              </div>
            </div>
          </div>
        </div>
      )}

      {collapsed && (
        <div className="p-2 border-t border-border flex justify-center">
          <div className="h-2 w-2 rounded-full bg-success animate-status-pulse" title="All systems operational" />
        </div>
      )}

      {/* Toggle button — centered on the right edge of the sidebar */}
      <button
        onClick={() => setCollapsed(!collapsed)}
        className="absolute -right-3 top-1/2 -translate-y-1/2 z-50 h-6 w-6 rounded-full bg-card border border-border flex items-center justify-center text-muted-foreground hover:text-foreground hover:bg-secondary shadow-md transition-colors"
        title={collapsed ? 'Expand sidebar' : 'Collapse sidebar'}
      >
        {collapsed ? <ChevronRight className="h-3 w-3" /> : <ChevronLeft className="h-3 w-3" />}
      </button>
    </aside>
  )
}
