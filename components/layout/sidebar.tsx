'use client'

import Link from 'next/link'
import { usePathname } from 'next/navigation'
import { LayoutDashboard, Map, Brain, Cpu, Waves } from 'lucide-react'
import { cn } from '@/lib/utils'

const navItems = [
  {
    label: 'Dashboard',
    href: '/',
    icon: LayoutDashboard
  },
  {
    label: 'Live Map',
    href: '/live-map',
    icon: Map
  },
  {
    label: 'AI Decision',
    href: '/ai-decision',
    icon: Brain
  },
  {
    label: 'System',
    href: '/system',
    icon: Cpu
  },
  {
    label: 'Flood Intelligence',
    href: '/flood-intelligence',
    icon: Waves
  }
]

export function Sidebar() {
  const pathname = usePathname()

  return (
    <aside className="w-64 border-r border-border bg-card flex flex-col">
      <nav className="flex-1 p-4 space-y-2">
        {navItems.map((item) => {
          const isActive = pathname === item.href
          return (
            <Link
              key={item.href}
              href={item.href}
              className={cn(
                'flex items-center gap-3 px-4 py-3 rounded-xl text-sm font-medium transition-all duration-200',
                isActive
                  ? 'bg-primary/10 text-primary glow-border-primary'
                  : 'text-muted-foreground hover:text-foreground hover:bg-secondary'
              )}
            >
              <item.icon className={cn('h-5 w-5', isActive && 'text-primary')} />
              {item.label}
              {isActive && (
                <span className="ml-auto h-2 w-2 rounded-full bg-primary animate-status-pulse" />
              )}
            </Link>
          )
        })}
      </nav>

      <div className="p-4 border-t border-border">
        <div className="rounded-xl bg-secondary p-4">
          <div className="flex items-center gap-2 mb-2">
            <div className="h-2 w-2 rounded-full bg-success animate-status-pulse" />
            <span className="text-xs font-medium text-foreground">System Status</span>
          </div>
          <p className="text-xs text-muted-foreground">All systems operational</p>
          <div className="mt-3 grid grid-cols-2 gap-2 text-xs">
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
    </aside>
  )
}
