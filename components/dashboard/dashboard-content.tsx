'use client'

import { useState, useEffect } from 'react'
import { useRouter } from 'next/navigation'
import { Bot, Target, Users, AlertTriangle, Play, Pause, Square, Home, Check, X, Activity } from 'lucide-react'
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card'
import { Button } from '@/components/ui/button'
import { Badge } from '@/components/ui/badge'
import { Progress } from '@/components/ui/progress'
import { boats, victims, alerts } from '@/lib/mock-data'
import dynamic from 'next/dynamic'

const MiniMapComponent = dynamic(() => import('./mini-map-component'), {
  ssr: false,
  loading: () => (
    <div className="h-full w-full flex items-center justify-center bg-secondary/30 rounded-xl">
      <div className="text-muted-foreground text-sm">Loading map...</div>
    </div>
  )
})

export function DashboardContent() {
  const router = useRouter()
  const [missionStarted, setMissionStarted] = useState(true)
  const [isPaused, setIsPaused] = useState(false)
  const [notification, setNotification] = useState<{ message: string; type: 'success' | 'warning' | 'danger' } | null>(null)
  const [floodPrediction, setFloodPrediction] = useState<{status: string, flood_risk: number, water_depth: number, alertLevel: string, message: string} | null>(null)

  useEffect(() => {
    // Generate 24 hours of mock sensor data to send to our Python AI model
    const mockData = Array.from({ length: 24 }).map((_, i) => ({
      temperature_c: 28 + Math.random() * 5,
      rainfall_mm: Math.random() * 20,
      river_level_m: 4 + Math.random() * 2,
      flow_rate_m3s: 150 + Math.random() * 50,
      turbidity_ntu: 30 + Math.random() * 20
    }))
    
    // Simulate real-time higher river level values towards the end to trigger AI prediction
    mockData[23].river_level_m = 8.5
    
    fetch('http://localhost:8000/api/predict', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(mockData)
    })
    .then(res => res.json())
    .then(data => {
      if (data.status === 'success') {
        setFloodPrediction(data)
      }
    })
    .catch(err => console.log("AI Model API not running locally yet", err))
  }, [])

  const onlineBoats = boats.filter(r => r.status === 'online').length
  const activeMissions = boats.filter(r => r.missionStatus === 'Active').length
  const detectedVictims = victims.filter(v => v.status !== 'Rescued').length
  const criticalAlerts = alerts.filter(a => a.severity === 'critical').length

  const showNotification = (message: string, type: 'success' | 'warning' | 'danger') => {
    setNotification({ message, type })
    setTimeout(() => setNotification(null), 3000)
  }

  const handleStartMission = () => {
    setMissionStarted(true)
    setIsPaused(false)
    showNotification('Mission started - All boats activated', 'success')
  }

  const handlePauseAll = () => {
    setIsPaused(!isPaused)
    showNotification(isPaused ? 'Boats resumed operations' : 'All boats paused', 'warning')
  }

  const handleEmergencyStop = () => {
    setMissionStarted(false)
    setIsPaused(false)
    showNotification('EMERGENCY STOP - All boats halted immediately', 'danger')
  }

  const handleReturnToBase = () => {
    setMissionStarted(false)
    showNotification('Return to base initiated - All boats returning', 'warning')
  }

  return (
    <div className="space-y-6">
      {/* Notification Toast */}
      {notification && (
        <div className={`fixed top-20 right-4 z-50 px-4 py-3 rounded-lg shadow-lg flex items-center gap-2 animate-in slide-in-from-top-2 ${
          notification.type === 'success' ? 'bg-success text-success-foreground' :
          notification.type === 'warning' ? 'bg-warning text-warning-foreground' :
          'bg-danger text-danger-foreground'
        }`}>
          {notification.type === 'success' ? <Check className="h-4 w-4" /> : 
           notification.type === 'danger' ? <X className="h-4 w-4" /> :
           <AlertTriangle className="h-4 w-4" />}
          {notification.message}
        </div>
      )}

      <div>
        <h2 className="text-2xl font-bold text-foreground">Mission Dashboard</h2>
        <p className="text-muted-foreground">Real-time overview of rescue operations</p>
      </div>

      {floodPrediction && (
        <Card className={`border-border ${floodPrediction.alertLevel === 'Danger' ? 'bg-danger/10 border-danger/50 glow-border-danger' : 'bg-warning/10 border-warning/50'}`}>
          <CardHeader className="pb-2">
            <CardTitle className="text-foreground flex items-center gap-2">
              <Activity className="h-5 w-5 text-primary" />
              AI Flood Intelligence Model
              <Badge variant={floodPrediction.alertLevel === 'Danger' ? 'destructive' : 'secondary'} className="ml-auto">
                {floodPrediction.alertLevel} Risk
              </Badge>
            </CardTitle>
          </CardHeader>
          <CardContent>
            <p className="text-sm text-foreground mb-4">{floodPrediction.message}</p>
            <div className="grid grid-cols-2 gap-4">
              <div>
                <span className="text-xs text-muted-foreground block mb-1">Flood Risk Probability</span>
                <Progress value={floodPrediction.flood_risk * 100} className="h-2" />
              </div>
              <div>
                <span className="text-xs text-muted-foreground block mb-1">Water Depth Forecast</span>
                <span className="text-sm font-semibold text-foreground">{floodPrediction.water_depth} cm</span>
              </div>
            </div>
          </CardContent>
        </Card>
      )}

      {/* Stats Grid */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
        <Card className="bg-card border-border cursor-pointer hover:border-primary/50 transition-colors" onClick={() => router.push('/system')}>
          <CardHeader className="flex flex-row items-center justify-between pb-2">
            <CardTitle className="text-sm font-medium text-muted-foreground">Boats Online</CardTitle>
            <Bot className="h-4 w-4 text-primary" />
          </CardHeader>
          <CardContent>
            <div className="text-3xl font-bold text-foreground">{onlineBoats}/{boats.length}</div>
            <div className="flex items-center gap-2 mt-2">
              <span className="h-2 w-2 rounded-full bg-success animate-status-pulse" />
              <span className="text-xs text-muted-foreground">All systems nominal</span>
            </div>
          </CardContent>
        </Card>

        <Card className="bg-card border-border cursor-pointer hover:border-primary/50 transition-colors" onClick={() => router.push('/live-map')}>
          <CardHeader className="flex flex-row items-center justify-between pb-2">
            <CardTitle className="text-sm font-medium text-muted-foreground">Active Missions</CardTitle>
            <Target className="h-4 w-4 text-success" />
          </CardHeader>
          <CardContent>
            <div className="text-3xl font-bold text-foreground">{activeMissions}</div>
            <Progress value={(activeMissions / boats.length) * 100} className="mt-2 h-1" />
          </CardContent>
        </Card>

        <Card className="bg-card border-border cursor-pointer hover:border-primary/50 transition-colors" onClick={() => router.push('/live-map')}>
          <CardHeader className="flex flex-row items-center justify-between pb-2">
            <CardTitle className="text-sm font-medium text-muted-foreground">Victims Detected</CardTitle>
            <Users className="h-4 w-4 text-warning" />
          </CardHeader>
          <CardContent>
            <div className="text-3xl font-bold text-foreground">{detectedVictims}</div>
            <div className="flex items-center gap-2 mt-2">
              <Badge variant="secondary" className="text-xs">
                {victims.filter(v => v.status === 'Critical').length} Critical
              </Badge>
            </div>
          </CardContent>
        </Card>

        <Card className="bg-card border-border glow-border-danger cursor-pointer hover:border-danger/70 transition-colors" onClick={() => router.push('/system')}>
          <CardHeader className="flex flex-row items-center justify-between pb-2">
            <CardTitle className="text-sm font-medium text-muted-foreground">Active Alerts</CardTitle>
            <AlertTriangle className="h-4 w-4 text-danger" />
          </CardHeader>
          <CardContent>
            <div className="text-3xl font-bold text-danger">{criticalAlerts}</div>
            <div className="flex items-center gap-2 mt-2">
              <span className="h-2 w-2 rounded-full bg-danger animate-status-pulse" />
              <span className="text-xs text-muted-foreground">Requires attention</span>
            </div>
          </CardContent>
        </Card>
      </div>

      {/* Main Grid */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        {/* Mini Live Map */}
        <Card className="lg:col-span-2 bg-card border-border">
          <CardHeader>
            <CardTitle className="text-foreground">Live Operations Map</CardTitle>
            <CardDescription>Real-time view of active rescue operations</CardDescription>
          </CardHeader>
          <CardContent>
            <div className="h-64 rounded-xl overflow-hidden border border-border">
              <MiniMapComponent boats={boats} victims={victims} />
            </div>
            <Button 
              variant="outline" 
              className="w-full mt-4"
              onClick={() => router.push('/live-map')}
            >
              Open Full Map
            </Button>
          </CardContent>
        </Card>

        {/* Quick Actions */}
        <Card className="bg-card border-border">
          <CardHeader>
            <CardTitle className="text-foreground">Quick Actions</CardTitle>
            <CardDescription>Emergency controls and commands</CardDescription>
          </CardHeader>
          <CardContent className="space-y-3">
            <Button 
              className={`w-full justify-start gap-3 ${
                missionStarted && !isPaused 
                  ? 'bg-success/20 text-success border border-success hover:bg-success/30' 
                  : 'bg-success hover:bg-success/90 text-success-foreground'
              }`}
              onClick={handleStartMission}
              disabled={missionStarted && !isPaused}
            >
              <Play className="h-4 w-4" />
              {missionStarted && !isPaused ? 'Mission Running' : 'Start Mission'}
            </Button>
            <Button 
              variant="secondary" 
              className={`w-full justify-start gap-3 ${isPaused ? 'ring-2 ring-warning' : ''}`}
              onClick={handlePauseAll}
              disabled={!missionStarted}
            >
              <Pause className="h-4 w-4" />
              {isPaused ? 'Resume All Boats' : 'Pause All Boats'}
            </Button>
            <Button 
              variant="destructive" 
              className="w-full justify-start gap-3"
              onClick={handleEmergencyStop}
            >
              <Square className="h-4 w-4" />
              Emergency Stop
            </Button>
            <Button 
              variant="outline" 
              className="w-full justify-start gap-3"
              onClick={handleReturnToBase}
            >
              <Home className="h-4 w-4" />
              Return to Base
            </Button>
          </CardContent>
        </Card>
      </div>

      {/* Recent Alerts */}
      <Card className="bg-card border-border">
        <CardHeader>
          <CardTitle className="text-foreground">Recent Alerts</CardTitle>
          <CardDescription>Latest system notifications and warnings</CardDescription>
        </CardHeader>
        <CardContent>
          <div className="space-y-3">
            {alerts.slice(0, 4).map((alert) => (
              <div
                key={alert.id}
                className={`flex items-center gap-4 p-3 rounded-xl border cursor-pointer transition-colors ${
                  alert.severity === 'critical'
                    ? 'border-danger/50 bg-danger/5 glow-border-danger hover:bg-danger/10'
                    : alert.severity === 'warning'
                    ? 'border-warning/50 bg-warning/5 hover:bg-warning/10'
                    : 'border-border bg-secondary/50 hover:bg-secondary/70'
                }`}
                onClick={() => router.push('/system')}
              >
                <div
                  className={`h-2 w-2 rounded-full ${
                    alert.severity === 'critical'
                      ? 'bg-danger animate-status-pulse'
                      : alert.severity === 'warning'
                      ? 'bg-warning'
                      : 'bg-primary'
                  }`}
                />
                <div className="flex-1">
                  <p className="text-sm font-medium text-foreground">{alert.message}</p>
                  <p className="text-xs text-muted-foreground">{alert.timestamp}</p>
                </div>
                <Badge
                  variant={alert.severity === 'critical' ? 'destructive' : 'secondary'}
                  className="capitalize"
                >
                  {alert.severity}
                </Badge>
              </div>
            ))}
          </div>
        </CardContent>
      </Card>
    </div>
  )
}
