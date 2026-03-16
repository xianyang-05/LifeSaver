'use client'

import { Cpu, MemoryStick, Camera, Radio, Thermometer, HardDrive, Activity, MoveHorizontal, Square, RotateCcw, Home, Settings, Wifi, WifiOff, Battery } from 'lucide-react'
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
import { robots, systemMetrics } from '@/lib/mock-data'

export function SystemContent() {
  return (
    <div className="space-y-6">
      <div>
        <h2 className="text-2xl font-bold text-foreground">System Management</h2>
        <p className="text-muted-foreground">Robot control and system diagnostics</p>
      </div>

      {/* Robot Management Table */}
      <Card className="bg-card border-border">
        <CardHeader>
          <CardTitle className="text-foreground flex items-center gap-2">
            <Settings className="h-5 w-5 text-primary" />
            Robot Management
          </CardTitle>
          <CardDescription>View and control all robots in the fleet</CardDescription>
        </CardHeader>
        <CardContent>
          <Table>
            <TableHeader>
              <TableRow className="border-border hover:bg-transparent">
                <TableHead className="text-muted-foreground">Robot ID</TableHead>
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
              {robots.map((robot) => (
                <TableRow key={robot.id} className="border-border">
                  <TableCell>
                    <div className="flex items-center gap-2">
                      <div
                        className={`h-2 w-2 rounded-full ${
                          robot.status === 'online'
                            ? 'bg-success animate-status-pulse'
                            : robot.status === 'warning'
                            ? 'bg-warning'
                            : 'bg-muted-foreground'
                        }`}
                      />
                      <span className="font-mono font-semibold text-foreground">{robot.id}</span>
                    </div>
                    <span className="text-xs text-muted-foreground">{robot.name}</span>
                  </TableCell>
                  <TableCell>
                    <Badge
                      variant={robot.status === 'online' ? 'default' : robot.status === 'warning' ? 'secondary' : 'outline'}
                      className={`${
                        robot.status === 'online'
                          ? 'bg-success/20 text-success border-success/30'
                          : robot.status === 'warning'
                          ? 'bg-warning/20 text-warning border-warning/30'
                          : 'bg-muted text-muted-foreground'
                      }`}
                    >
                      {robot.status}
                    </Badge>
                  </TableCell>
                  <TableCell>
                    <div className="flex items-center gap-2">
                      <Battery className={`h-4 w-4 ${robot.battery < 30 ? 'text-danger' : robot.battery < 50 ? 'text-warning' : 'text-success'}`} />
                      <Progress value={robot.battery} className="w-16 h-2" />
                      <span className={`text-sm ${robot.battery < 30 ? 'text-danger' : 'text-foreground'}`}>
                        {robot.battery}%
                      </span>
                    </div>
                  </TableCell>
                  <TableCell>
                    <span className="font-mono text-xs text-muted-foreground">
                      {robot.location.lat.toFixed(4)}°, {robot.location.lng.toFixed(4)}°
                    </span>
                  </TableCell>
                  <TableCell>
                    <Badge variant={robot.mode === 'Auto' ? 'default' : 'secondary'}>
                      {robot.mode}
                    </Badge>
                  </TableCell>
                  <TableCell>
                    <Badge
                      variant="outline"
                      className={`${
                        robot.missionStatus === 'Active'
                          ? 'border-success/50 text-success'
                          : robot.missionStatus === 'Returning'
                          ? 'border-warning/50 text-warning'
                          : 'border-border text-muted-foreground'
                      }`}
                    >
                      {robot.missionStatus}
                    </Badge>
                  </TableCell>
                  <TableCell>
                    {robot.status !== 'offline' ? (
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
                    <Button variant="ghost" size="sm" disabled={robot.status === 'offline'}>
                      Control
                    </Button>
                  </TableCell>
                </TableRow>
              ))}
            </TableBody>
          </Table>
        </CardContent>
      </Card>

      {/* Diagnostics Grid */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
        <Card className="bg-card border-border">
          <CardHeader className="pb-2">
            <CardTitle className="text-sm font-medium text-muted-foreground flex items-center gap-2">
              <Cpu className="h-4 w-4 text-primary" />
              CPU Usage
            </CardTitle>
          </CardHeader>
          <CardContent>
            <div className="flex items-end gap-2">
              <span className="text-3xl font-bold text-foreground">{systemMetrics.cpuUsage}%</span>
              <span className="text-sm text-muted-foreground mb-1">utilization</span>
            </div>
            <Progress value={systemMetrics.cpuUsage} className="mt-3 h-2" />
            <div className="flex justify-between mt-2 text-xs text-muted-foreground">
              <span>8 cores active</span>
              <span className="text-success">Normal</span>
            </div>
          </CardContent>
        </Card>

        <Card className="bg-card border-border">
          <CardHeader className="pb-2">
            <CardTitle className="text-sm font-medium text-muted-foreground flex items-center gap-2">
              <MemoryStick className="h-4 w-4 text-primary" />
              Memory Usage
            </CardTitle>
          </CardHeader>
          <CardContent>
            <div className="flex items-end gap-2">
              <span className="text-3xl font-bold text-foreground">{systemMetrics.memoryUsage}%</span>
              <span className="text-sm text-muted-foreground mb-1">allocated</span>
            </div>
            <Progress value={systemMetrics.memoryUsage} className="mt-3 h-2" />
            <div className="flex justify-between mt-2 text-xs text-muted-foreground">
              <span>8.6 / 16 GB</span>
              <span className="text-success">Healthy</span>
            </div>
          </CardContent>
        </Card>

        <Card className="bg-card border-border">
          <CardHeader className="pb-2">
            <CardTitle className="text-sm font-medium text-muted-foreground flex items-center gap-2">
              <Activity className="h-4 w-4 text-success" />
              Sensor Health
            </CardTitle>
          </CardHeader>
          <CardContent>
            <div className="flex items-end gap-2">
              <span className="text-3xl font-bold text-success">{systemMetrics.sensorHealth}%</span>
              <span className="text-sm text-muted-foreground mb-1">operational</span>
            </div>
            <Progress value={systemMetrics.sensorHealth} className="mt-3 h-2" />
            <div className="flex justify-between mt-2 text-xs text-muted-foreground">
              <span>24/24 sensors</span>
              <span className="text-success">All Active</span>
            </div>
          </CardContent>
        </Card>

        <Card className="bg-card border-border">
          <CardHeader className="pb-2">
            <CardTitle className="text-sm font-medium text-muted-foreground flex items-center gap-2">
              <Camera className="h-4 w-4 text-primary" />
              Camera Status
            </CardTitle>
          </CardHeader>
          <CardContent>
            <div className="flex items-center gap-3">
              <div className={`h-3 w-3 rounded-full ${systemMetrics.cameraStatus === 'Online' ? 'bg-success animate-status-pulse' : 'bg-danger'}`} />
              <span className="text-2xl font-bold text-foreground">{systemMetrics.cameraStatus}</span>
            </div>
            <div className="mt-3 space-y-2">
              <div className="flex justify-between text-xs">
                <span className="text-muted-foreground">Resolution</span>
                <span className="text-foreground">1920x1080</span>
              </div>
              <div className="flex justify-between text-xs">
                <span className="text-muted-foreground">Frame Rate</span>
                <span className="text-foreground">30 fps</span>
              </div>
              <div className="flex justify-between text-xs">
                <span className="text-muted-foreground">Night Vision</span>
                <span className="text-success">Active</span>
              </div>
            </div>
          </CardContent>
        </Card>

        <Card className="bg-card border-border">
          <CardHeader className="pb-2">
            <CardTitle className="text-sm font-medium text-muted-foreground flex items-center gap-2">
              <Radio className="h-4 w-4 text-primary" />
              Communication Signal
            </CardTitle>
          </CardHeader>
          <CardContent>
            <div className="flex items-end gap-2">
              <span className="text-3xl font-bold text-foreground">{systemMetrics.communicationSignal}%</span>
              <span className="text-sm text-muted-foreground mb-1">strength</span>
            </div>
            <Progress value={systemMetrics.communicationSignal} className="mt-3 h-2" />
            <div className="flex justify-between mt-2 text-xs text-muted-foreground">
              <span>Latency: 12ms</span>
              <span className="text-success">Excellent</span>
            </div>
          </CardContent>
        </Card>

        <Card className="bg-card border-border">
          <CardHeader className="pb-2">
            <CardTitle className="text-sm font-medium text-muted-foreground flex items-center gap-2">
              <Thermometer className="h-4 w-4 text-warning" />
              System Temperature
            </CardTitle>
          </CardHeader>
          <CardContent>
            <div className="flex items-end gap-2">
              <span className="text-3xl font-bold text-foreground">42°C</span>
              <span className="text-sm text-muted-foreground mb-1">average</span>
            </div>
            <Progress value={42} className="mt-3 h-2" />
            <div className="flex justify-between mt-2 text-xs text-muted-foreground">
              <span>Max: 85°C</span>
              <span className="text-success">Cool</span>
            </div>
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
          <CardDescription>Emergency control commands for selected robot</CardDescription>
        </CardHeader>
        <CardContent>
          <div className="flex flex-wrap gap-3">
            <Button variant="outline" className="gap-2">
              <MoveHorizontal className="h-4 w-4" />
              Move
            </Button>
            <Button variant="destructive" className="gap-2">
              <Square className="h-4 w-4" />
              Emergency Stop
            </Button>
            <Button variant="secondary" className="gap-2">
              <RotateCcw className="h-4 w-4" />
              Reset Sensors
            </Button>
            <Button variant="outline" className="gap-2">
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
