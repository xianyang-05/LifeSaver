'use client'

import { useState, useEffect } from 'react'
import { Play, Pause, Home, Gamepad2, Battery, Navigation, AlertTriangle, User, Droplets, MapPin, Radio, Target, X, Check } from 'lucide-react'
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card'
import { Button } from '@/components/ui/button'
import { Badge } from '@/components/ui/badge'
import { Progress } from '@/components/ui/progress'
import { robots as initialRobots, victims as initialVictims, type Robot, type Victim } from '@/lib/mock-data'
import dynamic from 'next/dynamic'

// Dynamically import the map to avoid SSR issues with Leaflet
const MapComponent = dynamic(() => import('./map-component'), {
  ssr: false,
  loading: () => (
    <div className="h-full w-full flex items-center justify-center bg-secondary/30 rounded-xl">
      <div className="text-muted-foreground">Loading map...</div>
    </div>
  )
})

export function LiveMapContent() {
  const [robots, setRobots] = useState<Robot[]>(initialRobots)
  const [victims, setVictims] = useState<Victim[]>(initialVictims)
  const [missionStatus, setMissionStatus] = useState<'running' | 'paused' | 'stopped'>('running')
  const [manualOverride, setManualOverride] = useState(false)
  const [selectedRobot, setSelectedRobot] = useState<string | null>(null)
  const [selectedVictim, setSelectedVictim] = useState<string | null>(null)
  const [notification, setNotification] = useState<string | null>(null)

  // Simulate robot movement when mission is running
  useEffect(() => {
    if (missionStatus !== 'running' || manualOverride) return

    const interval = setInterval(() => {
      setRobots(prev => prev.map(robot => {
        if (robot.status === 'offline' || robot.missionStatus === 'Charging') return robot
        
        // Simulate small movement
        const latChange = (Math.random() - 0.5) * 0.0005
        const lngChange = (Math.random() - 0.5) * 0.0005
        
        return {
          ...robot,
          location: {
            lat: robot.location.lat + latChange,
            lng: robot.location.lng + lngChange
          },
          battery: Math.max(robot.battery - 0.1, 0)
        }
      }))
    }, 2000)

    return () => clearInterval(interval)
  }, [missionStatus, manualOverride])

  const showNotification = (message: string) => {
    setNotification(message)
    setTimeout(() => setNotification(null), 3000)
  }

  const handleStart = () => {
    setMissionStatus('running')
    setRobots(prev => prev.map(robot => 
      robot.status !== 'offline' ? { ...robot, missionStatus: 'Active' } : robot
    ))
    showNotification('Mission started - All robots activated')
  }

  const handlePause = () => {
    setMissionStatus('paused')
    showNotification('Mission paused - All robots holding position')
  }

  const handleReturnToBase = () => {
    setMissionStatus('stopped')
    setRobots(prev => prev.map(robot => ({
      ...robot,
      missionStatus: robot.status !== 'offline' ? 'Returning' : robot.missionStatus
    })))
    showNotification('Return to base initiated - All robots returning')
  }

  const handleManualOverride = () => {
    setManualOverride(!manualOverride)
    if (!manualOverride) {
      setMissionStatus('paused')
      showNotification('Manual override activated - Autonomous mode disabled')
    } else {
      showNotification('Manual override deactivated - Autonomous mode enabled')
    }
  }

  const handleRobotSelect = (robotId: string) => {
    setSelectedRobot(selectedRobot === robotId ? null : robotId)
  }

  const handleVictimSelect = (victimId: string) => {
    setSelectedVictim(selectedVictim === victimId ? null : victimId)
  }

  const assignRobotToVictim = (robotId: string, victimId: string) => {
    setVictims(prev => prev.map(v => 
      v.id === victimId ? { ...v, assignedRobot: robotId, status: 'En Route' as const } : v
    ))
    showNotification(`${robotId} assigned to rescue ${victimId}`)
  }

  return (
    <div className="h-full flex flex-col gap-4">
      {/* Notification Toast */}
      {notification && (
        <div className="fixed top-20 right-4 z-50 bg-primary text-primary-foreground px-4 py-3 rounded-lg shadow-lg flex items-center gap-2 animate-in slide-in-from-top-2">
          <Check className="h-4 w-4" />
          {notification}
        </div>
      )}

      <div>
        <h2 className="text-2xl font-bold text-foreground">Live Mission Map</h2>
        <p className="text-muted-foreground">
          Real-time monitoring and control center
          {manualOverride && (
            <Badge variant="destructive" className="ml-2">Manual Override Active</Badge>
          )}
        </p>
      </div>

      <div className="flex-1 grid grid-cols-1 lg:grid-cols-4 gap-4 min-h-0">
        {/* Left Panel - Robot List */}
        <Card className="bg-card border-border overflow-auto">
          <CardHeader className="pb-3">
            <CardTitle className="text-foreground text-sm flex items-center gap-2">
              <Radio className="h-4 w-4 text-primary" />
              Mission Control
            </CardTitle>
            <CardDescription>Click robot to select/track</CardDescription>
          </CardHeader>
          <CardContent className="space-y-3">
            {robots.map((robot) => (
              <div
                key={robot.id}
                onClick={() => handleRobotSelect(robot.id)}
                className={`p-3 rounded-xl border transition-all cursor-pointer ${
                  selectedRobot === robot.id
                    ? 'border-primary bg-primary/10 ring-2 ring-primary/50'
                    : robot.status === 'online'
                    ? 'border-success/30 bg-success/5 hover:border-success/50'
                    : robot.status === 'warning'
                    ? 'border-warning/30 bg-warning/5 hover:border-warning/50'
                    : 'border-border bg-secondary/30 hover:border-muted-foreground/30'
                }`}
              >
                <div className="flex items-center justify-between mb-2">
                  <div className="flex items-center gap-2">
                    <div
                      className={`h-2 w-2 rounded-full ${
                        robot.status === 'online'
                          ? 'bg-success animate-status-pulse'
                          : robot.status === 'warning'
                          ? 'bg-warning animate-status-pulse'
                          : 'bg-muted-foreground'
                      }`}
                    />
                    <span className="font-mono text-sm font-semibold text-foreground">{robot.id}</span>
                  </div>
                  <Badge variant={robot.mode === 'Auto' ? 'default' : 'secondary'} className="text-xs">
                    {manualOverride ? 'Manual' : robot.mode}
                  </Badge>
                </div>
                <p className="text-xs text-muted-foreground mb-2">{robot.name}</p>
                <div className="flex items-center gap-2 mb-2">
                  <Battery className={`h-3 w-3 ${robot.battery < 30 ? 'text-danger' : 'text-success'}`} />
                  <Progress value={robot.battery} className="flex-1 h-1" />
                  <span className="text-xs text-muted-foreground">{Math.round(robot.battery)}%</span>
                </div>
                <div className="flex items-center justify-between text-xs">
                  <span className={`${
                    robot.missionStatus === 'Active' ? 'text-success' :
                    robot.missionStatus === 'Returning' ? 'text-warning' :
                    'text-muted-foreground'
                  }`}>
                    {robot.missionStatus}
                  </span>
                  <span className="text-muted-foreground">{robot.speed} m/s</span>
                </div>
              </div>
            ))}
          </CardContent>
        </Card>

        {/* Center - Main Map */}
        <Card className="lg:col-span-2 bg-card border-border flex flex-col min-h-0">
          <CardHeader className="pb-3 flex-shrink-0">
            <div className="flex items-center justify-between">
              <CardTitle className="text-foreground text-sm flex items-center gap-2">
                <MapPin className="h-4 w-4 text-primary" />
                Operations Area
                <Badge variant={missionStatus === 'running' ? 'default' : 'secondary'} className="ml-2">
                  {missionStatus === 'running' ? 'Live' : missionStatus === 'paused' ? 'Paused' : 'Stopped'}
                </Badge>
              </CardTitle>
              <div className="flex items-center gap-2 text-xs">
                <span className="flex items-center gap-1">
                  <span className="h-2 w-2 rounded-full bg-success" /> Robot
                </span>
                <span className="flex items-center gap-1">
                  <span className="h-2 w-2 rounded-full bg-danger" /> Victim
                </span>
                <span className="flex items-center gap-1">
                  <span className="h-2 w-2 rounded-full bg-warning" /> Hazard
                </span>
              </div>
            </div>
          </CardHeader>
          <CardContent className="flex-1 min-h-0">
            <div className="h-full rounded-xl overflow-hidden border border-border">
              <MapComponent 
                robots={robots} 
                victims={victims}
                selectedRobot={selectedRobot}
                selectedVictim={selectedVictim}
                onRobotSelect={handleRobotSelect}
                onVictimSelect={handleVictimSelect}
              />
            </div>
          </CardContent>
        </Card>

        {/* Right Panel - Victim Info */}
        <Card className="bg-card border-border overflow-auto">
          <CardHeader className="pb-3">
            <CardTitle className="text-foreground text-sm flex items-center gap-2">
              <Target className="h-4 w-4 text-danger" />
              Victim Information
            </CardTitle>
            <CardDescription>Click to select and assign robot</CardDescription>
          </CardHeader>
          <CardContent className="space-y-3">
            {victims.filter(v => v.status !== 'Rescued').map((victim) => (
              <div
                key={victim.id}
                onClick={() => handleVictimSelect(victim.id)}
                className={`p-3 rounded-xl border cursor-pointer transition-all ${
                  selectedVictim === victim.id
                    ? 'border-primary bg-primary/10 ring-2 ring-primary/50'
                    : victim.status === 'Critical'
                    ? 'border-danger/30 bg-danger/5 glow-border-danger hover:border-danger/50'
                    : victim.status === 'En Route'
                    ? 'border-primary/30 bg-primary/5 hover:border-primary/50'
                    : 'border-border bg-secondary/30 hover:border-muted-foreground/30'
                }`}
              >
                <div className="flex items-center justify-between mb-2">
                  <span className="font-mono text-sm font-semibold text-foreground">{victim.id}</span>
                  <Badge
                    variant={victim.status === 'Critical' ? 'destructive' : victim.status === 'En Route' ? 'default' : 'secondary'}
                    className="text-xs"
                  >
                    {victim.status}
                  </Badge>
                </div>
                
                <div className="space-y-2 text-xs">
                  <div className="flex items-center justify-between">
                    <span className="text-muted-foreground flex items-center gap-1">
                      <MapPin className="h-3 w-3" /> GPS
                    </span>
                    <span className="font-mono text-foreground">
                      {victim.location.lat.toFixed(4)}, {victim.location.lng.toFixed(4)}
                    </span>
                  </div>
                  
                  <div className="flex items-center justify-between">
                    <span className="text-muted-foreground">Confidence</span>
                    <div className="flex items-center gap-2">
                      <Progress value={victim.detectionConfidence} className="w-16 h-1" />
                      <span className="text-foreground">{victim.detectionConfidence}%</span>
                    </div>
                  </div>
                  
                  <div className="flex items-center justify-between">
                    <span className="text-muted-foreground flex items-center gap-1">
                      <Droplets className="h-3 w-3" /> Water Depth
                    </span>
                    <span className={`font-semibold ${victim.waterDepth > 1.5 ? 'text-danger' : victim.waterDepth > 1 ? 'text-warning' : 'text-foreground'}`}>
                      {victim.waterDepth}m
                    </span>
                  </div>
                  
                  <div className="flex items-center justify-between">
                    <span className="text-muted-foreground">Priority Score</span>
                    <span className={`font-bold ${victim.priorityScore > 90 ? 'text-danger' : victim.priorityScore > 70 ? 'text-warning' : 'text-foreground'}`}>
                      {victim.priorityScore}
                    </span>
                  </div>

                  {victim.assignedRobot ? (
                    <div className="flex items-center justify-between pt-1 border-t border-border">
                      <span className="text-muted-foreground">Assigned</span>
                      <Badge variant="outline" className="text-xs">{victim.assignedRobot}</Badge>
                    </div>
                  ) : selectedVictim === victim.id && (
                    <div className="pt-2 border-t border-border">
                      <p className="text-muted-foreground mb-2">Assign robot:</p>
                      <div className="flex flex-wrap gap-1">
                        {robots.filter(r => r.status === 'online' && r.missionStatus !== 'Returning').map(r => (
                          <Button 
                            key={r.id} 
                            size="sm" 
                            variant="outline" 
                            className="h-6 text-xs"
                            onClick={(e) => {
                              e.stopPropagation()
                              assignRobotToVictim(r.id, victim.id)
                            }}
                          >
                            {r.id}
                          </Button>
                        ))}
                      </div>
                    </div>
                  )}
                </div>
              </div>
            ))}
          </CardContent>
        </Card>
      </div>

      {/* Bottom Controls */}
      <Card className="bg-card border-border flex-shrink-0">
        <CardContent className="py-4">
          <div className="flex items-center justify-between flex-wrap gap-4">
            <div className="flex items-center gap-2">
              <AlertTriangle className="h-4 w-4 text-warning" />
              <span className="text-sm text-muted-foreground">Manual Override Controls</span>
              {selectedRobot && (
                <Badge variant="outline" className="ml-2">
                  Controlling: {selectedRobot}
                </Badge>
              )}
            </div>
            <div className="flex items-center gap-3 flex-wrap">
              <Button 
                className={`gap-2 ${missionStatus === 'running' ? 'bg-success/20 text-success border-success' : 'bg-success hover:bg-success/90 text-success-foreground'}`}
                variant={missionStatus === 'running' ? 'outline' : 'default'}
                onClick={handleStart}
                disabled={missionStatus === 'running'}
              >
                <Play className="h-4 w-4" />
                {missionStatus === 'running' ? 'Running' : 'Start'}
              </Button>
              <Button 
                variant="secondary" 
                className={`gap-2 ${missionStatus === 'paused' ? 'ring-2 ring-primary' : ''}`}
                onClick={handlePause}
                disabled={missionStatus !== 'running'}
              >
                <Pause className="h-4 w-4" />
                Pause
              </Button>
              <Button 
                variant="outline" 
                className="gap-2"
                onClick={handleReturnToBase}
              >
                <Home className="h-4 w-4" />
                Return to Base
              </Button>
              <Button 
                variant={manualOverride ? 'default' : 'destructive'}
                className={`gap-2 ${manualOverride ? 'bg-danger' : ''}`}
                onClick={handleManualOverride}
              >
                {manualOverride ? <X className="h-4 w-4" /> : <Gamepad2 className="h-4 w-4" />}
                {manualOverride ? 'Exit Manual' : 'Manual Override'}
              </Button>
            </div>
          </div>
        </CardContent>
      </Card>
    </div>
  )
}
