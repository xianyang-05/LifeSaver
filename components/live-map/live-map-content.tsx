'use client'

import { useState, useEffect } from 'react'
import { Play, Pause, Home, Gamepad2, Battery, Navigation, AlertTriangle, User, Droplets, MapPin, Radio, Target, X, Check, Eye, Cpu, Signal } from 'lucide-react'
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card'
import { Button } from '@/components/ui/button'
import { Badge } from '@/components/ui/badge'
import { Progress } from '@/components/ui/progress'
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogDescription } from '@/components/ui/dialog'
import { boats as initialBoats, victims as initialVictims, type Boat, type Victim } from '@/lib/mock-data'
import dynamic from 'next/dynamic'

// Dynamically import the map to avoid SSR issues with Leaflet
const MapComponent = dynamic(() => import('@/components/dashboard/mini-map-component'), {
  ssr: false,
  loading: () => (
    <div className="h-full w-full flex items-center justify-center bg-secondary/30 rounded-xl">
      <div className="text-muted-foreground">Loading map...</div>
    </div>
  )
})

export function LiveMapContent() {
  const [boats, setBoats] = useState<Boat[]>(initialBoats)
  const [victims, setVictims] = useState<Victim[]>(initialVictims)
  const [missionStatus, setMissionStatus] = useState<'running' | 'paused' | 'stopped'>('running')
  const [manualOverride, setManualOverride] = useState(false)
  const [selectedBoat, setSelectedBoat] = useState<string | null>(null)
  const [selectedVictim, setSelectedVictim] = useState<string | null>(null)
  const [notification, setNotification] = useState<string | null>(null)
  const [detailsBoat, setDetailsBoat] = useState<string | null>(null)

  // Simulate boat movement when mission is running
  useEffect(() => {
    if (missionStatus !== 'running' || manualOverride) return

    const interval = setInterval(() => {
      setBoats(prev => prev.map(boat => {
        if (boat.status === 'offline' || boat.missionStatus === 'Charging') return boat
        
        // Simulate small movement
        const latChange = (Math.random() - 0.5) * 0.0005
        const lngChange = (Math.random() - 0.5) * 0.0005
        
        return {
          ...boat,
          location: {
            lat: boat.location.lat + latChange,
            lng: boat.location.lng + lngChange
          },
          battery: Math.max(boat.battery - 0.1, 0)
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
    setBoats(prev => prev.map(boat => 
      boat.status !== 'offline' ? { ...boat, missionStatus: 'Active' } : boat
    ))
    showNotification('Mission started - All boats activated')
  }

  const handlePause = () => {
    setMissionStatus('paused')
    showNotification('Mission paused - All boats holding position')
  }

  const handleReturnToBase = () => {
    setMissionStatus('stopped')
    setBoats(prev => prev.map(boat => ({
      ...boat,
      missionStatus: boat.status !== 'offline' ? 'Returning' : boat.missionStatus
    })))
    showNotification('Return to base initiated - All boats returning')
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

  const handleBoatSelect = (boatId: string) => {
    setSelectedBoat(selectedBoat === boatId ? null : boatId)
  }

  const handleVictimSelect = (victimId: string) => {
    setSelectedVictim(selectedVictim === victimId ? null : victimId)
  }

  const assignBoatToVictim = (boatId: string, victimId: string) => {
    setVictims(prev => prev.map(v => 
      v.id === victimId ? { ...v, assignedBoat: boatId, status: 'En Route' as const } : v
    ))
    showNotification(`${boatId} assigned to rescue ${victimId}`)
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
        {/* Left Panel - Boat List */}
        <Card className="bg-card border-border overflow-auto">
          <CardHeader className="pb-3">
            <CardTitle className="text-foreground text-sm flex items-center gap-2">
              <Radio className="h-4 w-4 text-primary" />
              Mission Control
            </CardTitle>
            <CardDescription>Click boat to select/track</CardDescription>
          </CardHeader>
          <CardContent className="space-y-3">
            {boats.map((boat) => (
              <div
                key={boat.id}
                onClick={() => handleBoatSelect(boat.id)}
                className={`p-3 rounded-xl border transition-all cursor-pointer ${
                  selectedBoat === boat.id
                    ? 'border-primary bg-primary/10 ring-2 ring-primary/50'
                    : boat.status === 'online'
                    ? 'border-success/30 bg-success/5 hover:border-success/50'
                    : boat.status === 'warning'
                    ? 'border-warning/30 bg-warning/5 hover:border-warning/50'
                    : 'border-border bg-secondary/30 hover:border-muted-foreground/30'
                }`}
              >
                <div className="flex items-center justify-between mb-2">
                  <div className="flex items-center gap-2">
                    <div
                      className={`h-2 w-2 rounded-full ${
                        boat.status === 'online'
                          ? 'bg-success animate-status-pulse'
                          : boat.status === 'warning'
                          ? 'bg-warning animate-status-pulse'
                          : 'bg-muted-foreground'
                      }`}
                    />
                    <span className="font-mono text-sm font-semibold text-foreground">{boat.id}</span>
                  </div>
                  <Badge variant={boat.mode === 'Auto' ? 'default' : 'secondary'} className="text-xs">
                    {manualOverride ? 'Manual' : boat.mode}
                  </Badge>
                </div>
                <p className="text-xs text-muted-foreground mb-2">{boat.name}</p>
                <div className="flex items-center gap-2 mb-2">
                  <Battery className={`h-3 w-3 ${boat.battery < 30 ? 'text-danger' : 'text-success'}`} />
                  <Progress value={boat.battery} className="flex-1 h-1" />
                  <span className="text-xs text-muted-foreground">{Math.round(boat.battery)}%</span>
                </div>
                <div className="flex items-center justify-between text-xs">
                  <span className={`${
                    boat.missionStatus === 'Active' ? 'text-success' :
                    boat.missionStatus === 'Returning' ? 'text-warning' :
                    'text-muted-foreground'
                  }`}>
                    {boat.missionStatus}
                  </span>
                  <span className="text-muted-foreground">{boat.speed} m/s</span>
                </div>
                <div className="mt-2 pt-2 border-t border-border">
                  <Button 
                    size="sm" 
                    className="w-full gap-1.5 bg-cyan-500 text-white hover:bg-cyan-400 shadow-md shadow-cyan-500/20 font-semibold" 
                    onClick={(e) => { e.stopPropagation(); setDetailsBoat(boat.id); }}
                  >
                    <Eye className="h-3.5 w-3.5" />
                    View Details
                  </Button>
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
                  <span className="h-2 w-2 rounded-full bg-success" /> Boat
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
                boats={boats} 
                victims={victims}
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
            <CardDescription>Click to select and assign boat</CardDescription>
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

                  {victim.assignedBoat ? (
                    <div className="flex items-center justify-between pt-1 border-t border-border">
                      <span className="text-muted-foreground">Assigned</span>
                      <Badge variant="outline" className="text-xs">{victim.assignedBoat}</Badge>
                    </div>
                  ) : selectedVictim === victim.id && (
                    <div className="pt-2 border-t border-border">
                      <p className="text-muted-foreground mb-2">Assign boat:</p>
                      <div className="flex flex-wrap gap-1">
                        {boats.filter(r => r.status === 'online' && r.missionStatus !== 'Returning').map(r => (
                          <Button 
                            key={r.id} 
                            size="sm" 
                            variant="outline" 
                            className="h-6 text-xs"
                            onClick={(e) => {
                              e.stopPropagation()
                              assignBoatToVictim(r.id, victim.id)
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
              {selectedBoat && (
                <Badge variant="outline" className="ml-2">
                  Controlling: {selectedBoat}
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

      {/* Boat Details Dialog */}
      <Dialog open={!!detailsBoat} onOpenChange={(open) => !open && setDetailsBoat(null)}>
        <DialogContent className="sm:max-w-[560px]">
          <DialogHeader>
            <DialogTitle className="flex items-center gap-2">
              <span className="font-mono">{detailsBoat}</span> — Live Status
            </DialogTitle>
            <DialogDescription>Real-time telemetry and camera feed</DialogDescription>
          </DialogHeader>
          {detailsBoat && (() => {
            const boat = boats.find(r => r.id === detailsBoat)
            if (!boat) return null;
            return (
              <div className="space-y-4">
                {/* Camera Feed */}
                <div className="aspect-video relative rounded-lg overflow-hidden bg-black border border-border">
                  <img src="https://images.unsplash.com/photo-1547683905-f686c993aae5?auto=format&fit=crop&q=80&w=800" alt="camera feed" className="object-cover w-full h-full opacity-80" />
                  <div className="absolute top-2 left-2 flex items-center gap-1 bg-black/70 px-2 py-1 rounded text-xs font-mono text-danger">
                    <span className="w-2 h-2 rounded-full bg-danger animate-pulse"></span> LIVE
                  </div>
                  <div className="absolute top-2 right-2 bg-black/70 px-2 py-1 rounded text-xs font-mono text-muted-foreground">
                    {boat.id} · CAM-1
                  </div>
                  <div className="absolute bottom-2 left-2 flex flex-col gap-0.5 text-[10px] font-mono text-success bg-black/70 px-2 py-1 rounded">
                    <span>LAT: {boat.location.lat.toFixed(6)}</span>
                    <span>LNG: {boat.location.lng.toFixed(6)}</span>
                    <span>ALT: 3.2m</span>
                  </div>
                  {/* Crosshair */}
                  <div className="absolute inset-0 pointer-events-none flex items-center justify-center">
                    <div className="w-6 h-6 border border-white/40 rounded-full" />
                    <div className="absolute w-[1px] h-8 bg-white/30" />
                    <div className="absolute w-8 h-[1px] bg-white/30" />
                  </div>
                </div>

                {/* Status grid */}
                <div className="grid grid-cols-4 gap-3">
                  <div className="rounded-lg bg-secondary/50 p-3 text-center">
                    <p className="text-[10px] text-muted-foreground mb-1 flex items-center justify-center gap-1"><Cpu className="h-3 w-3" /> Status</p>
                    <p className={`text-sm font-bold ${boat.status === 'online' ? 'text-success' : boat.status === 'warning' ? 'text-warning' : 'text-muted-foreground'}`}>{boat.status.toUpperCase()}</p>
                  </div>
                  <div className="rounded-lg bg-secondary/50 p-3 text-center">
                    <p className="text-[10px] text-muted-foreground mb-1 flex items-center justify-center gap-1"><Battery className="h-3 w-3" /> Battery</p>
                    <p className={`text-sm font-bold ${boat.battery < 30 ? 'text-danger' : 'text-foreground'}`}>{Math.round(boat.battery)}%</p>
                  </div>
                  <div className="rounded-lg bg-secondary/50 p-3 text-center">
                    <p className="text-[10px] text-muted-foreground mb-1 flex items-center justify-center gap-1"><Navigation className="h-3 w-3" /> Speed</p>
                    <p className="text-sm font-bold text-foreground">{boat.speed} m/s</p>
                  </div>
                  <div className="rounded-lg bg-secondary/50 p-3 text-center">
                    <p className="text-[10px] text-muted-foreground mb-1 flex items-center justify-center gap-1"><Signal className="h-3 w-3" /> Signal</p>
                    <p className="text-sm font-bold text-success">Strong</p>
                  </div>
                </div>

                <div className="flex items-center justify-between text-sm px-1">
                  <span className="text-muted-foreground">Mission</span>
                  <span className={`font-semibold ${ boat.missionStatus === 'Active' ? 'text-success' : boat.missionStatus === 'Returning' ? 'text-warning' : 'text-muted-foreground'}`}>{boat.missionStatus}</span>
                  <span className="text-muted-foreground">Mode</span>
                  <span className="font-semibold text-foreground">{boat.mode}</span>
                </div>
              </div>
            )
          })()}
        </DialogContent>
      </Dialog>
    </div>
  )
}
