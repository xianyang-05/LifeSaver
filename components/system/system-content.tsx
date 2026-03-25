'use client'

import { useState } from 'react'
import { Cpu, MemoryStick, Camera, Radio, Thermometer, HardDrive, Activity, MoveHorizontal, Square, RotateCcw, Home, Settings, Wifi, WifiOff, Battery, TrendingUp, ChevronUp, ChevronDown, ChevronLeft, ChevronRight, X } from 'lucide-react'
import { LineChart, Line, ResponsiveContainer, ReferenceLine, XAxis, YAxis, CartesianGrid, Tooltip } from 'recharts'
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card'
import { Button } from '@/components/ui/button'
import { Badge } from '@/components/ui/badge'
import { Progress } from '@/components/ui/progress'
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from '@/components/ui/table'
import { boats, systemMetrics } from '@/lib/mock-data'
export function SystemContent() {
  const [activeControlId, setActiveControlId] = useState<string | null>(null)

  const systemPredictionData = [
    { time: '00:00', cpu: 45, memory: 50, health: 100 },
    { time: '04:00', cpu: 55, memory: 52, health: 99 },
    { time: '08:00', cpu: 75, memory: 65, health: 98 },
    { time: '12:00', cpu: 85, memory: 70, health: 95 },
    { time: '16:00', cpu: 65, memory: 60, health: 94 },
    { time: '20:00', cpu: 50, memory: 55, health: 92 },
    { time: '24:00', cpu: 40, memory: 50, health: 90 },
  ]

  const activeBoat = boats.find(r => r.id === activeControlId)

  return (
    <div className="space-y-6">
      <div>
        <h2 className="text-2xl font-bold text-foreground">System Management</h2>
        <p className="text-muted-foreground">Boat control and system diagnostics</p>
      </div>

      {/* Boat Management Table */}
      <Card className="bg-card border-border">
        <CardHeader>
          <CardTitle className="text-foreground flex items-center gap-2">
            <Settings className="h-5 w-5 text-primary" />
            Boat Management
          </CardTitle>
          <CardDescription>View and control all boats in the fleet</CardDescription>
        </CardHeader>
        <CardContent>
          <Table>
            <TableHeader>
              <TableRow className="border-border hover:bg-transparent">
                <TableHead className="text-muted-foreground">Boat ID</TableHead>
                <TableHead className="text-muted-foreground">Status</TableHead>
                <TableHead className="text-muted-foreground">Battery</TableHead>
                <TableHead className="text-muted-foreground">Location</TableHead>
                <TableHead className="text-muted-foreground">Mode</TableHead>
                <TableHead className="text-muted-foreground">Mission</TableHead>
                <TableHead className="text-muted-foreground">Connection</TableHead>
                <TableHead className="text-muted-foreground text-right">Actions</TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {boats.map((boat) => (
                <TableRow 
                  key={boat.id} 
                  className={`border-border transition-colors ${activeControlId === boat.id ? 'bg-primary/5 border-primary/40' : ''}`}
                >
                  <TableCell>
                    <div className="flex items-center gap-2">
                      <div
                        className={`h-2 w-2 rounded-full ${
                          boat.status === 'online'
                            ? 'bg-success animate-status-pulse'
                            : boat.status === 'warning'
                            ? 'bg-warning'
                            : 'bg-muted-foreground'
                        }`}
                      />
                      <span className="font-mono font-semibold text-foreground">{boat.id}</span>
                    </div>
                    <span className="text-xs text-muted-foreground">{boat.name}</span>
                  </TableCell>
                  <TableCell>
                    <Badge
                      variant={boat.status === 'online' ? 'default' : boat.status === 'warning' ? 'secondary' : 'outline'}
                      className={`${
                        boat.status === 'online'
                          ? 'bg-success/20 text-success border-success/30'
                          : boat.status === 'warning'
                          ? 'bg-warning/20 text-warning border-warning/30'
                          : 'bg-muted text-muted-foreground'
                      }`}
                    >
                      {boat.status}
                    </Badge>
                  </TableCell>
                  <TableCell>
                    <div className="flex items-center gap-2">
                      <Battery className={`h-4 w-4 ${boat.battery < 30 ? 'text-danger' : boat.battery < 50 ? 'text-warning' : 'text-success'}`} />
                      <Progress value={boat.battery} className={`w-16 h-2 ${boat.battery < 30 ? '[&>div]:bg-danger' : boat.battery < 50 ? '[&>div]:bg-warning' : '[&>div]:bg-success'}`} />
                      <span className={`text-sm ${boat.battery < 30 ? 'text-danger' : boat.battery < 50 ? 'text-warning' : 'text-success'}`}>
                        {boat.battery}%
                      </span>
                    </div>
                  </TableCell>
                  <TableCell>
                    <span className="font-mono text-xs text-muted-foreground">
                      {boat.location.lat.toFixed(4)}°, {boat.location.lng.toFixed(4)}°
                    </span>
                  </TableCell>
                  <TableCell>
                    <Badge variant={boat.mode === 'Auto' ? 'default' : 'secondary'}>
                      {boat.mode}
                    </Badge>
                  </TableCell>
                  <TableCell>
                    <Badge
                      variant="outline"
                      className={`${
                        boat.missionStatus === 'Active'
                          ? 'border-success/50 text-success'
                          : boat.missionStatus === 'Returning'
                          ? 'border-warning/50 text-warning'
                          : 'border-border text-muted-foreground'
                      }`}
                    >
                      {boat.missionStatus}
                    </Badge>
                  </TableCell>
                  <TableCell>
                    {boat.status !== 'offline' ? (
                      <div className="flex items-center gap-1 text-success">
                        <Wifi className="h-4 w-4" />
                        <span className="text-xs">Strong</span>
                      </div>
                    ) : (
                      <div className="flex items-center gap-1 text-danger">
                        <WifiOff className="h-4 w-4" />
                        <span className="text-xs">Lost</span>
                      </div>
                    )}
                  </TableCell>
                  <TableCell className="text-right">
                    <Button 
                      variant={activeControlId === boat.id ? "default" : "outline"} 
                      size="sm" 
                      disabled={boat.status === 'offline'}
                      onClick={() => setActiveControlId(activeControlId === boat.id ? null : boat.id)}
                      className={activeControlId === boat.id ? "glow-primary shadow-[0_0_15px_rgba(59,130,246,0.3)]" : "border-primary/40 text-primary hover:bg-primary/10 transition-all duration-200"}
                    >
                      {activeControlId === boat.id ? "Release" : "Control"}
                    </Button>
                  </TableCell>
                </TableRow>
              ))}
            </TableBody>
          </Table>
        </CardContent>
      </Card>

      {/* Remote Control Interface */}
      {activeBoat && (
        <Card className="bg-card border-primary/40 ring-1 ring-primary/20 shadow-[0_0_30px_rgba(59,130,246,0.1)] overflow-hidden animate-in fade-in slide-in-from-top-4 duration-300">
          <CardHeader className="bg-primary/5 border-b border-border py-4">
            <div className="flex items-center justify-between">
              <div className="flex items-center gap-3">
                <div className="h-10 w-10 rounded-lg bg-primary/20 flex items-center justify-center animate-status-pulse">
                  <Cpu className="h-6 w-6 text-primary" />
                </div>
                <div>
                  <CardTitle className="text-lg text-foreground flex items-center gap-2">
                    Remote Operator Interface: {activeBoat.id}
                    <Badge className="bg-success/20 text-success border-success/30 animate-pulse">LIVE LINK</Badge>
                  </CardTitle>
                  <CardDescription>Direct manual override for {activeBoat.name}</CardDescription>
                </div>
              </div>
              <Button variant="ghost" size="icon" onClick={() => setActiveControlId(null)} className="h-8 w-8 hover:bg-danger/10 hover:text-danger rounded-full transition-colors">
                <X className="h-4 w-4" />
              </Button>
            </div>
          </CardHeader>
          <CardContent className="pt-6">
            <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
              {/* D-Pad Controls */}
              <div className="flex flex-col items-center justify-center space-y-4 bg-secondary/20 p-8 rounded-2xl border border-border/50 relative overflow-hidden group">
                <div className="absolute inset-0 bg-grid-white/[0.02] bg-[size:20px_20px]" />
                <div className="relative z-10 grid grid-cols-3 gap-3 p-4 bg-background/40 backdrop-blur-md rounded-full border border-primary/20 shadow-2xl">
                  <div />
                  <Button variant="outline" size="icon" className="h-14 w-14 rounded-xl border-primary/50 text-primary hover:bg-primary/20 hover:scale-110 active:scale-95 transition-all shadow-[0_0_15px_rgba(59,130,246,0.2)]">
                    <ChevronUp className="h-8 w-8" />
                  </Button>
                  <div />
                  <Button variant="outline" size="icon" className="h-14 w-14 rounded-xl border-primary/50 text-primary hover:bg-primary/20 hover:scale-110 active:scale-95 transition-all shadow-[0_0_15px_rgba(59,130,246,0.2)]">
                    <ChevronLeft className="h-8 w-8" />
                  </Button>
                  <div className="h-14 w-14 rounded-xl bg-primary/10 flex items-center justify-center border border-primary/10">
                    <div className="h-3 w-3 rounded-full bg-primary animate-ping" />
                  </div>
                  <Button variant="outline" size="icon" className="h-14 w-14 rounded-xl border-primary/50 text-primary hover:bg-primary/20 hover:scale-110 active:scale-95 transition-all shadow-[0_0_15px_rgba(59,130,246,0.2)]">
                    <ChevronRight className="h-8 w-8" />
                  </Button>
                  <div />
                  <Button variant="outline" size="icon" className="h-14 w-14 rounded-xl border-primary/50 text-primary hover:bg-primary/20 hover:scale-110 active:scale-95 transition-all shadow-[0_0_15px_rgba(59,130,246,0.2)]">
                    <ChevronDown className="h-8 w-8" />
                  </Button>
                  <div />
                </div>
                <div className="text-xs font-mono text-muted-foreground uppercase tracking-widest bg-background/50 px-3 py-1 rounded-full border border-border">Manual Thruster Control</div>
              </div>

              {/* Status Feed */}
              <div className="lg:col-span-2 space-y-6">
                <div className="grid grid-cols-2 gap-4">
                  <div className="space-y-4 p-4 rounded-xl bg-secondary/10 border border-border/50">
                    <div className="flex justify-between items-center text-xs uppercase text-muted-foreground font-mono">
                      <span>Stream Latency</span>
                      <span className="text-success">12ms</span>
                    </div>
                    <Progress value={12} className="h-1 bg-success/10" />
                    
                    <div className="flex justify-between items-center text-xs uppercase text-muted-foreground font-mono">
                      <span>Uplink Signal</span>
                      <span className="text-success">98%</span>
                    </div>
                    <Progress value={98} className="h-1 bg-success/10" />
                  </div>
                  
                  <div className="space-y-4 p-4 rounded-xl bg-secondary/10 border border-border/50">
                    <div className="flex justify-between items-center text-xs uppercase text-muted-foreground font-mono">
                      <span>Voltage Core</span>
                      <span className="text-primary">12.4V</span>
                    </div>
                    <Progress value={85} className="h-1 bg-primary/10" />
                    
                    <div className="flex justify-between items-center text-xs uppercase text-muted-foreground font-mono">
                      <span>Thermal Load</span>
                      <span className="text-warning">42°C</span>
                    </div>
                    <Progress value={42} className="h-1 bg-warning/10" />
                  </div>
                </div>

                <div className="bg-background/50 rounded-xl p-4 border border-border border-dashed font-mono text-xs space-y-1 max-h-[120px] overflow-y-auto">
                  <div className="text-muted-foreground">[{new Date().toLocaleTimeString()}] UI: Remote link established to boat-{activeBoat.id}...</div>
                  <div className="text-success">[{new Date().toLocaleTimeString()}] SYS: Handshake successful. Control active.</div>
                  <div className="text-muted-foreground">[{new Date().toLocaleTimeString()}] SENS: Distance sensors recalibrated.</div>
                  <div className="text-primary">[{new Date().toLocaleTimeString()}] NAV: GLONASS feed steady (12 sats).</div>
                  <div className="text-muted-foreground">[{new Date().toLocaleTimeString()}] CMD: Ready for manual override sequence.</div>
                </div>
              </div>
            </div>
          </CardContent>
        </Card>
      )}

      {/* Diagnostics 3×2 Grid with Per-Metric Sparklines */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
        {/* CPU */}
        <Card className="bg-card border-border">
          <CardHeader className="pb-2">
            <CardTitle className="text-sm font-medium text-muted-foreground flex items-center gap-2">
              <Cpu className="h-4 w-4 text-primary" />
              CPU Usage
            </CardTitle>
          </CardHeader>
          <CardContent>
            <div className="flex items-end justify-between mb-2">
              <span className={`text-3xl font-bold ${systemMetrics.cpuUsage > 80 ? 'text-success' : systemMetrics.cpuUsage > 50 ? 'text-warning' : 'text-danger'}`}>{systemMetrics.cpuUsage}%</span>
              <span className={`text-xs ${systemMetrics.cpuUsage > 80 ? 'text-success' : systemMetrics.cpuUsage > 50 ? 'text-warning' : 'text-danger'}`}>{systemMetrics.cpuUsage > 80 ? 'Excellent' : systemMetrics.cpuUsage > 50 ? 'Normal' : 'Low'}</span>
            </div>
            <Progress value={systemMetrics.cpuUsage} className={`h-1.5 mb-6 ${systemMetrics.cpuUsage > 80 ? '[&>div]:bg-success' : systemMetrics.cpuUsage > 50 ? '[&>div]:bg-warning' : '[&>div]:bg-danger'}`} />
            <div className="h-36">
              <ResponsiveContainer width="100%" height="100%">
                <LineChart data={systemPredictionData}>
                  <CartesianGrid strokeDasharray="3 3" stroke="#1f2937" />
                  <XAxis dataKey="time" tick={{ fill: '#9ca3af', fontSize: 10 }} stroke="#1f2937" />
                  <YAxis tick={{ fill: '#9ca3af', fontSize: 10 }} stroke="#1f2937" unit="%" domain={[0, 100]} />
                  <Tooltip contentStyle={{ backgroundColor: '#111827', border: '1px solid #1f2937', borderRadius: '8px', color: '#e5e7eb' }} />
                  <ReferenceLine y={80} stroke="#ef4444" strokeDasharray="3 2" strokeWidth={1} label={{ value: 'Warn', fill: '#ef4444', fontSize: 10, position: 'right' }} />
                  <Line type="monotone" dataKey="cpu" stroke="#3b82f6" strokeWidth={2} dot={false} name="CPU %" />
                </LineChart>
              </ResponsiveContainer>
            </div>
            <p className="text-xs text-muted-foreground mt-1">8 cores · Peak 85% @ 12:00</p>
          </CardContent>
        </Card>

        {/* Memory */}
        <Card className="bg-card border-border">
          <CardHeader className="pb-2">
            <CardTitle className="text-sm font-medium text-muted-foreground flex items-center gap-2">
              <MemoryStick className="h-4 w-4 text-primary" />
              Memory Usage
            </CardTitle>
          </CardHeader>
          <CardContent>
            <div className="flex items-end justify-between mb-2">
              <span className={`text-3xl font-bold ${systemMetrics.memoryUsage > 80 ? 'text-success' : systemMetrics.memoryUsage > 50 ? 'text-warning' : 'text-danger'}`}>{systemMetrics.memoryUsage}%</span>
              <span className={`text-xs ${systemMetrics.memoryUsage > 80 ? 'text-success' : systemMetrics.memoryUsage > 50 ? 'text-warning' : 'text-danger'}`}>{systemMetrics.memoryUsage > 80 ? 'Excellent' : systemMetrics.memoryUsage > 50 ? 'Normal' : 'Low'}</span>
            </div>
            <Progress value={systemMetrics.memoryUsage} className={`h-1.5 mb-6 ${systemMetrics.memoryUsage > 80 ? '[&>div]:bg-success' : systemMetrics.memoryUsage > 50 ? '[&>div]:bg-warning' : '[&>div]:bg-danger'}`} />
            <div className="h-36">
              <ResponsiveContainer width="100%" height="100%">
                <LineChart data={systemPredictionData}>
                  <CartesianGrid strokeDasharray="3 3" stroke="#1f2937" />
                  <XAxis dataKey="time" tick={{ fill: '#9ca3af', fontSize: 10 }} stroke="#1f2937" />
                  <YAxis tick={{ fill: '#9ca3af', fontSize: 10 }} stroke="#1f2937" unit="%" domain={[0, 100]} />
                  <Tooltip contentStyle={{ backgroundColor: '#111827', border: '1px solid #1f2937', borderRadius: '8px', color: '#e5e7eb' }} />
                  <ReferenceLine y={80} stroke="#ef4444" strokeDasharray="3 2" strokeWidth={1} label={{ value: 'Warn', fill: '#ef4444', fontSize: 10, position: 'right' }} />
                  <Line type="monotone" dataKey="memory" stroke="#f59e0b" strokeWidth={2} dot={false} name="Memory %" />
                </LineChart>
              </ResponsiveContainer>
            </div>
            <p className="text-xs text-muted-foreground mt-1">8.6 / 16 GB · Peak 70% @ 12:00</p>
          </CardContent>
        </Card>

        {/* Fleet Health */}
        <Card className="bg-card border-border">
          <CardHeader className="pb-2">
            <CardTitle className="text-sm font-medium text-muted-foreground flex items-center gap-2">
              <Activity className="h-4 w-4 text-success" />
              Fleet Health
            </CardTitle>
          </CardHeader>
          <CardContent>
            <div className="flex items-end justify-between mb-2">
              <span className={`text-3xl font-bold ${systemMetrics.sensorHealth > 80 ? 'text-success' : systemMetrics.sensorHealth > 50 ? 'text-warning' : 'text-danger'}`}>{systemMetrics.sensorHealth}%</span>
              <span className={`text-xs ${systemMetrics.sensorHealth > 80 ? 'text-success' : systemMetrics.sensorHealth > 50 ? 'text-warning' : 'text-danger'}`}>{systemMetrics.sensorHealth > 80 ? 'Excellent' : systemMetrics.sensorHealth > 50 ? 'Declining' : 'Critical'}</span>
            </div>
            <Progress value={systemMetrics.sensorHealth} className={`h-1.5 mb-6 ${systemMetrics.sensorHealth > 80 ? '[&>div]:bg-success' : systemMetrics.sensorHealth > 50 ? '[&>div]:bg-warning' : '[&>div]:bg-danger'}`} />
            <div className="h-36">
              <ResponsiveContainer width="100%" height="100%">
                <LineChart data={systemPredictionData}>
                  <CartesianGrid strokeDasharray="3 3" stroke="#1f2937" />
                  <XAxis dataKey="time" tick={{ fill: '#9ca3af', fontSize: 10 }} stroke="#1f2937" />
                  <YAxis tick={{ fill: '#9ca3af', fontSize: 10 }} stroke="#1f2937" unit="%" domain={[0, 100]} />
                  <Tooltip contentStyle={{ backgroundColor: '#111827', border: '1px solid #1f2937', borderRadius: '8px', color: '#e5e7eb' }} />
                  <ReferenceLine y={80} stroke="#ef4444" strokeDasharray="3 2" strokeWidth={1} label={{ value: 'Warn', fill: '#ef4444', fontSize: 10, position: 'right' }} />
                  <Line type="monotone" dataKey="health" stroke="#22c55e" strokeWidth={2} dot={false} name="Health %" />
                </LineChart>
              </ResponsiveContainer>
            </div>
            <p className="text-xs text-muted-foreground mt-1">24/24 sensors · Maintenance @ 24:00</p>
          </CardContent>
        </Card>

        {/* Camera */}
        <Card className="bg-card border-border">
          <CardHeader className="pb-2">
            <CardTitle className="text-sm font-medium text-muted-foreground flex items-center gap-2">
              <Camera className="h-4 w-4 text-primary" />
              Camera Status
            </CardTitle>
          </CardHeader>
          <CardContent>
            <div className="flex items-center gap-3 mb-2">
              <div className={`h-3 w-3 rounded-full ${systemMetrics.cameraStatus === 'Online' ? 'bg-success animate-status-pulse' : 'bg-danger'}`} />
              <span className="text-2xl font-bold text-foreground">{systemMetrics.cameraStatus}</span>
            </div>
            <div className="space-y-2 text-xs mt-3">
              <div className="flex justify-between"><span className="text-muted-foreground">Resolution</span><span>1920×1080</span></div>
              <div className="flex justify-between"><span className="text-muted-foreground">Frame Rate</span><span>30 fps</span></div>
              <div className="flex justify-between"><span className="text-muted-foreground">Night Vision</span><span className="text-success">Active</span></div>
              <div className="flex justify-between"><span className="text-muted-foreground">Uptime</span><span className="text-success">99.8%</span></div>
            </div>
          </CardContent>
        </Card>

        {/* Communication */}
        <Card className="bg-card border-border">
          <CardHeader className="pb-2">
            <CardTitle className="text-sm font-medium text-muted-foreground flex items-center gap-2">
              <Radio className="h-4 w-4 text-primary" />
              Communication Signal
            </CardTitle>
          </CardHeader>
          <CardContent>
            <div className="flex items-end justify-between mb-2">
              <span className={`text-3xl font-bold ${systemMetrics.communicationSignal > 80 ? 'text-success' : systemMetrics.communicationSignal > 50 ? 'text-warning' : 'text-danger'}`}>{systemMetrics.communicationSignal}%</span>
              <span className={`text-xs ${systemMetrics.communicationSignal > 80 ? 'text-success' : systemMetrics.communicationSignal > 50 ? 'text-warning' : 'text-danger'}`}>{systemMetrics.communicationSignal > 80 ? 'Excellent' : systemMetrics.communicationSignal > 50 ? 'Normal' : 'Weak'}</span>
            </div>
            <Progress value={systemMetrics.communicationSignal} className={`h-1.5 mb-6 ${systemMetrics.communicationSignal > 80 ? '[&>div]:bg-success' : systemMetrics.communicationSignal > 50 ? '[&>div]:bg-warning' : '[&>div]:bg-danger'}`} />
            <div className="h-36">
              <ResponsiveContainer width="100%" height="100%">
                <LineChart data={systemPredictionData}>
                  <CartesianGrid strokeDasharray="3 3" stroke="#1f2937" />
                  <XAxis dataKey="time" tick={{ fill: '#9ca3af', fontSize: 10 }} stroke="#1f2937" />
                  <YAxis tick={{ fill: '#9ca3af', fontSize: 10 }} stroke="#1f2937" unit="%" domain={[0, 100]} />
                  <Tooltip contentStyle={{ backgroundColor: '#111827', border: '1px solid #1f2937', borderRadius: '8px', color: '#e5e7eb' }} />
                  <ReferenceLine y={80} stroke="#ef4444" strokeDasharray="3 2" strokeWidth={1} label={{ value: 'Warn', fill: '#ef4444', fontSize: 10, position: 'right' }} />
                  <Line type="monotone" dataKey="cpu" stroke="#8b5cf6" strokeWidth={2} dot={false} name="Signal %" />
                </LineChart>
              </ResponsiveContainer>
            </div>
            <p className="text-xs text-muted-foreground mt-1">Latency: 12ms · 5 boats connected</p>
          </CardContent>
        </Card>

        {/* Temperature */}
        <Card className="bg-card border-border">
          <CardHeader className="pb-2">
            <CardTitle className="text-sm font-medium text-muted-foreground flex items-center gap-2">
              <Thermometer className="h-4 w-4 text-warning" />
              System Temperature
            </CardTitle>
          </CardHeader>
          <CardContent>
            <div className="flex items-end justify-between mb-2">
              <span className={`text-3xl font-bold ${42 < 50 ? 'text-success' : 42 < 70 ? 'text-warning' : 'text-danger'}`}>42°C</span>
              <span className={`text-xs ${42 < 50 ? 'text-success' : 42 < 70 ? 'text-warning' : 'text-danger'}`}>{42 < 50 ? 'Cool' : 42 < 70 ? 'Warm' : 'Hot'}</span>
            </div>
            <Progress value={42} className={`h-1.5 mb-6 ${42 < 50 ? '[&>div]:bg-success' : 42 < 70 ? '[&>div]:bg-warning' : '[&>div]:bg-danger'}`} />
            <div className="h-36">
              <ResponsiveContainer width="100%" height="100%">
                <LineChart data={[
                  { time: '00:00', temp: 38 }, { time: '04:00', temp: 39 },
                  { time: '08:00', temp: 44 }, { time: '12:00', temp: 48 },
                  { time: '16:00', temp: 45 }, { time: '20:00', temp: 42 }, { time: '24:00', temp: 40 }
                ]}>
                  <CartesianGrid strokeDasharray="3 3" stroke="#1f2937" />
                  <XAxis dataKey="time" tick={{ fill: '#9ca3af', fontSize: 10 }} stroke="#1f2937" />
                  <YAxis tick={{ fill: '#9ca3af', fontSize: 10 }} stroke="#1f2937" unit="°C" domain={[0, 100]} />
                  <Tooltip contentStyle={{ backgroundColor: '#111827', border: '1px solid #1f2937', borderRadius: '8px', color: '#e5e7eb' }} />
                  <ReferenceLine y={70} stroke="#ef4444" strokeDasharray="3 2" strokeWidth={1} label={{ value: 'Max', fill: '#ef4444', fontSize: 10, position: 'right' }} />
                  <Line type="monotone" dataKey="temp" stroke="#f97316" strokeWidth={2} dot={false} name="Temp °C" />
                </LineChart>
              </ResponsiveContainer>
            </div>
            <p className="text-xs text-muted-foreground mt-1">Max: 85°C · Peak 48°C @ 12:00</p>
          </CardContent>
        </Card>
      </div>

      {/* Manual Override Controls */}

      <Card className="bg-card border-border">
        <CardHeader>
          <CardTitle className="text-foreground flex items-center gap-2">
            <HardDrive className="h-5 w-5 text-warning" />
            Manual Override Controls
          </CardTitle>
          <CardDescription>Emergency control commands for selected boat</CardDescription>
        </CardHeader>
        <CardContent>
          <div className="flex flex-wrap gap-3">
            <Button variant="outline" className="gap-2 border-warning/50 text-warning hover:bg-warning/10 hover:border-warning transition-all glow-warning">
              <MoveHorizontal className="h-4 w-4" />
              Move
            </Button>
            <Button variant="destructive" className="gap-2 shadow-[0_0_15px_rgba(239,68,68,0.2)] hover:shadow-[0_0_20px_rgba(239,68,68,0.3)] transition-all">
              <Square className="h-4 w-4" />
              Emergency Stop
            </Button>
            <Button variant="secondary" className="gap-2 bg-success/20 text-success border border-success/30 hover:bg-success/30 hover:border-success transition-all">
              <RotateCcw className="h-4 w-4" />
              Reset Sensors
            </Button>
            <Button variant="outline" className="gap-2 border-primary/50 text-primary hover:bg-primary/10 hover:border-primary transition-all">
              <Home className="h-4 w-4" />
              Return to Base
            </Button>
          </div>
          <p className="mt-4 text-xs text-muted-foreground">
            Warning: Manual override will disable autonomous navigation. Use with caution.
          </p>
        </CardContent>
      </Card>
    </div>
  )
}
