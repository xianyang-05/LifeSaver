'use client'

import { useState } from 'react'
import { Bell, Wifi, WifiOff, User, Battery, Radio, AlertTriangle, UserCheck } from 'lucide-react'
import { Button } from '@/components/ui/button'
import { Badge } from '@/components/ui/badge'
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuLabel,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from '@/components/ui/dropdown-menu'
import { alerts, robots } from '@/lib/mock-data'

export function Navbar() {
  const [isConnected] = useState(true)
  const onlineRobots = robots.filter(r => r.status === 'online').length
  const criticalAlerts = alerts.filter(a => a.severity === 'critical').length

  const getAlertIcon = (type: string) => {
    switch (type) {
      case 'battery':
        return <Battery className="h-4 w-4" />
      case 'communication':
        return <Radio className="h-4 w-4" />
      case 'collision':
        return <AlertTriangle className="h-4 w-4" />
      case 'victim':
        return <UserCheck className="h-4 w-4" />
      default:
        return <AlertTriangle className="h-4 w-4" />
    }
  }

  const getSeverityColor = (severity: string) => {
    switch (severity) {
      case 'critical':
        return 'text-danger'
      case 'warning':
        return 'text-warning'
      default:
        return 'text-primary'
    }
  }

  return (
    <header className="h-16 border-b border-border bg-card px-6 flex items-center justify-between">
      <div className="flex items-center gap-3">
        <div className="relative">
          <div className="h-10 w-10 rounded-xl bg-primary/20 flex items-center justify-center">
            <svg
              viewBox="0 0 24 24"
              fill="none"
              className="h-6 w-6 text-primary"
              stroke="currentColor"
              strokeWidth="2"
            >
              <path d="M12 2L2 7l10 5 10-5-10-5z" />
              <path d="M2 17l10 5 10-5" />
              <path d="M2 12l10 5 10-5" />
            </svg>
          </div>
          <span className="absolute -top-1 -right-1 h-3 w-3 rounded-full bg-success animate-status-pulse" />
        </div>
        <div>
          <h1 className="text-lg font-semibold text-foreground">LifeSaver Control</h1>
          <p className="text-xs text-muted-foreground">Autonomous Flood Rescue System</p>
        </div>
      </div>

      <div className="flex items-center gap-4">
        {/* Alert Dropdown */}
        <DropdownMenu>
          <DropdownMenuTrigger asChild>
            <Button variant="ghost" size="icon" className="relative">
              <Bell className="h-5 w-5" />
              {criticalAlerts > 0 && (
                <span className="absolute -top-1 -right-1 h-5 w-5 rounded-full bg-danger text-xs flex items-center justify-center text-danger-foreground animate-status-pulse">
                  {criticalAlerts}
                </span>
              )}
            </Button>
          </DropdownMenuTrigger>
          <DropdownMenuContent align="end" className="w-80">
            <DropdownMenuLabel className="flex items-center justify-between">
              <span>System Alerts</span>
              <Badge variant="secondary">{alerts.length} total</Badge>
            </DropdownMenuLabel>
            <DropdownMenuSeparator />
            {alerts.slice(0, 5).map((alert) => (
              <DropdownMenuItem key={alert.id} className="flex items-start gap-3 p-3">
                <div className={`mt-0.5 ${getSeverityColor(alert.severity)}`}>
                  {getAlertIcon(alert.type)}
                </div>
                <div className="flex-1 space-y-1">
                  <p className="text-sm font-medium leading-none">{alert.message}</p>
                  <p className="text-xs text-muted-foreground">{alert.timestamp}</p>
                </div>
                <Badge
                  variant={alert.severity === 'critical' ? 'destructive' : 'secondary'}
                  className="text-xs"
                >
                  {alert.severity}
                </Badge>
              </DropdownMenuItem>
            ))}
          </DropdownMenuContent>
        </DropdownMenu>

        {/* Connection Status */}
        <div className="flex items-center gap-2 px-3 py-1.5 rounded-lg bg-secondary">
          {isConnected ? (
            <>
              <Wifi className="h-4 w-4 text-success" />
              <span className="text-sm text-foreground">{onlineRobots}/{robots.length} Online</span>
            </>
          ) : (
            <>
              <WifiOff className="h-4 w-4 text-danger" />
              <span className="text-sm text-danger">Disconnected</span>
            </>
          )}
        </div>

        {/* User Avatar */}
        <DropdownMenu>
          <DropdownMenuTrigger asChild>
            <Button variant="ghost" size="icon" className="rounded-full">
              <div className="h-8 w-8 rounded-full bg-primary/20 flex items-center justify-center">
                <User className="h-4 w-4 text-primary" />
              </div>
            </Button>
          </DropdownMenuTrigger>
          <DropdownMenuContent align="end">
            <DropdownMenuLabel>Operator</DropdownMenuLabel>
            <DropdownMenuSeparator />
            <DropdownMenuItem>Profile</DropdownMenuItem>
            <DropdownMenuItem>Settings</DropdownMenuItem>
            <DropdownMenuItem>Log out</DropdownMenuItem>
          </DropdownMenuContent>
        </DropdownMenu>
      </div>
    </header>
  )
}
