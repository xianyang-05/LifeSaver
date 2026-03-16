'use client'

import { Waves, Map, TrendingUp, Droplets, AlertTriangle, CloudRain, Wind, Gauge, Calendar, ArrowUp, ArrowDown } from 'lucide-react'
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card'
import { Badge } from '@/components/ui/badge'
import { Progress } from '@/components/ui/progress'
import { floodPredictionData, floodGrowthData } from '@/lib/mock-data'
import { LineChart, Line, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer, AreaChart, Area, BarChart, Bar, Legend } from 'recharts'

export function FloodIntelligenceContent() {
  return (
    <div className="space-y-6">
      <div>
        <h2 className="text-2xl font-bold text-foreground">Flood Intelligence</h2>
        <p className="text-muted-foreground">AI-powered flood prediction and risk analysis</p>
      </div>

      {/* Quick Stats */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
        <Card className="bg-card border-border">
          <CardHeader className="pb-2">
            <CardTitle className="text-sm font-medium text-muted-foreground flex items-center gap-2">
              <Droplets className="h-4 w-4 text-primary" />
              Current Water Level
            </CardTitle>
          </CardHeader>
          <CardContent>
            <div className="flex items-end gap-2">
              <span className="text-3xl font-bold text-foreground">1.5m</span>
              <span className="text-sm text-danger flex items-center gap-1 mb-1">
                <ArrowUp className="h-3 w-3" />
                +0.3m
              </span>
            </div>
            <Progress value={60} className="mt-2 h-1" />
            <span className="text-xs text-muted-foreground">60% of critical level</span>
          </CardContent>
        </Card>

        <Card className="bg-card border-border">
          <CardHeader className="pb-2">
            <CardTitle className="text-sm font-medium text-muted-foreground flex items-center gap-2">
              <AlertTriangle className="h-4 w-4 text-warning" />
              Risk Level
            </CardTitle>
          </CardHeader>
          <CardContent>
            <div className="flex items-center gap-2">
              <span className="text-3xl font-bold text-warning">High</span>
            </div>
            <div className="mt-2 flex gap-1">
              <div className="h-2 flex-1 rounded-full bg-success" />
              <div className="h-2 flex-1 rounded-full bg-warning" />
              <div className="h-2 flex-1 rounded-full bg-warning animate-pulse" />
              <div className="h-2 flex-1 rounded-full bg-secondary" />
              <div className="h-2 flex-1 rounded-full bg-secondary" />
            </div>
            <span className="text-xs text-muted-foreground">Level 3 of 5</span>
          </CardContent>
        </Card>

        <Card className="bg-card border-border">
          <CardHeader className="pb-2">
            <CardTitle className="text-sm font-medium text-muted-foreground flex items-center gap-2">
              <CloudRain className="h-4 w-4 text-primary" />
              Rainfall Rate
            </CardTitle>
          </CardHeader>
          <CardContent>
            <div className="flex items-end gap-2">
              <span className="text-3xl font-bold text-foreground">24</span>
              <span className="text-sm text-muted-foreground mb-1">mm/hr</span>
            </div>
            <div className="flex items-center gap-1 mt-2 text-xs">
              <span className="text-warning flex items-center gap-1">
                <ArrowUp className="h-3 w-3" /> Heavy
              </span>
            </div>
          </CardContent>
        </Card>

        <Card className="bg-card border-border">
          <CardHeader className="pb-2">
            <CardTitle className="text-sm font-medium text-muted-foreground flex items-center gap-2">
              <Wind className="h-4 w-4 text-primary" />
              Wind Speed
            </CardTitle>
          </CardHeader>
          <CardContent>
            <div className="flex items-end gap-2">
              <span className="text-3xl font-bold text-foreground">35</span>
              <span className="text-sm text-muted-foreground mb-1">km/h</span>
            </div>
            <div className="flex items-center gap-1 mt-2 text-xs text-success">
              <ArrowDown className="h-3 w-3" /> Decreasing
            </div>
          </CardContent>
        </Card>
      </div>

      {/* Main Grid */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        {/* Flood Risk Map */}
        <Card className="bg-card border-border">
          <CardHeader>
            <CardTitle className="text-foreground flex items-center gap-2">
              <Map className="h-5 w-5 text-primary" />
              Flood Risk Map
            </CardTitle>
            <CardDescription>Areas with elevated flood risk</CardDescription>
          </CardHeader>
          <CardContent>
            <div className="h-64 rounded-xl bg-[#0a0f1a] border border-border relative overflow-hidden">
              {/* Grid */}
              <div className="absolute inset-0 opacity-20">
                <svg className="w-full h-full">
                  <defs>
                    <pattern id="riskGrid" width="30" height="30" patternUnits="userSpaceOnUse">
                      <path d="M 30 0 L 0 0 0 30" fill="none" stroke="#1f2937" strokeWidth="0.5" />
                    </pattern>
                  </defs>
                  <rect width="100%" height="100%" fill="url(#riskGrid)" />
                </svg>
              </div>

              {/* Risk zones */}
              <div className="absolute top-[10%] left-[15%] w-28 h-24 bg-danger/30 border border-danger/50 rounded-lg flex items-center justify-center backdrop-blur-sm">
                <div className="text-center">
                  <span className="text-xs text-danger font-semibold">Zone A</span>
                  <p className="text-xs text-danger/70">Critical</p>
                </div>
              </div>

              <div className="absolute top-[40%] right-[20%] w-24 h-20 bg-danger/20 border border-danger/40 rounded-lg flex items-center justify-center">
                <div className="text-center">
                  <span className="text-xs text-danger font-semibold">Zone B</span>
                  <p className="text-xs text-danger/70">High</p>
                </div>
              </div>

              <div className="absolute bottom-[15%] left-[30%] w-32 h-20 bg-warning/20 border border-warning/40 rounded-lg flex items-center justify-center">
                <div className="text-center">
                  <span className="text-xs text-warning font-semibold">Zone C</span>
                  <p className="text-xs text-warning/70">Moderate</p>
                </div>
              </div>

              <div className="absolute bottom-[30%] right-[10%] w-20 h-16 bg-success/20 border border-success/40 rounded-lg flex items-center justify-center">
                <div className="text-center">
                  <span className="text-xs text-success font-semibold">Zone D</span>
                  <p className="text-xs text-success/70">Low</p>
                </div>
              </div>

              {/* Legend */}
              <div className="absolute bottom-2 left-2 flex gap-3 text-xs">
                <span className="flex items-center gap-1"><span className="h-2 w-2 rounded-full bg-danger" /> Critical</span>
                <span className="flex items-center gap-1"><span className="h-2 w-2 rounded-full bg-warning" /> Moderate</span>
                <span className="flex items-center gap-1"><span className="h-2 w-2 rounded-full bg-success" /> Low</span>
              </div>
            </div>
          </CardContent>
        </Card>

        {/* Water Depth Prediction Chart */}
        <Card className="bg-card border-border">
          <CardHeader>
            <CardTitle className="text-foreground flex items-center gap-2">
              <Gauge className="h-5 w-5 text-primary" />
              Water Depth Prediction
            </CardTitle>
            <CardDescription>24-hour depth forecast</CardDescription>
          </CardHeader>
          <CardContent>
            <div className="h-64">
              <ResponsiveContainer width="100%" height="100%">
                <AreaChart data={floodPredictionData}>
                  <defs>
                    <linearGradient id="depthGradient" x1="0" y1="0" x2="0" y2="1">
                      <stop offset="5%" stopColor="#3b82f6" stopOpacity={0.3} />
                      <stop offset="95%" stopColor="#3b82f6" stopOpacity={0} />
                    </linearGradient>
                    <linearGradient id="predictedGradient" x1="0" y1="0" x2="0" y2="1">
                      <stop offset="5%" stopColor="#f59e0b" stopOpacity={0.3} />
                      <stop offset="95%" stopColor="#f59e0b" stopOpacity={0} />
                    </linearGradient>
                  </defs>
                  <CartesianGrid strokeDasharray="3 3" stroke="#1f2937" />
                  <XAxis dataKey="time" tick={{ fill: '#9ca3af', fontSize: 12 }} stroke="#1f2937" />
                  <YAxis tick={{ fill: '#9ca3af', fontSize: 12 }} stroke="#1f2937" unit="m" />
                  <Tooltip
                    contentStyle={{
                      backgroundColor: '#111827',
                      border: '1px solid #1f2937',
                      borderRadius: '8px',
                      color: '#e5e7eb'
                    }}
                  />
                  <Legend />
                  <Area
                    type="monotone"
                    dataKey="depth"
                    stroke="#3b82f6"
                    fill="url(#depthGradient)"
                    strokeWidth={2}
                    name="Actual"
                    connectNulls={false}
                  />
                  <Area
                    type="monotone"
                    dataKey="predicted"
                    stroke="#f59e0b"
                    fill="url(#predictedGradient)"
                    strokeWidth={2}
                    strokeDasharray="5 5"
                    name="Predicted"
                  />
                </AreaChart>
              </ResponsiveContainer>
            </div>
          </CardContent>
        </Card>
      </div>

      {/* Flood Growth Prediction */}
      <Card className="bg-card border-border">
        <CardHeader>
          <CardTitle className="text-foreground flex items-center gap-2">
            <TrendingUp className="h-5 w-5 text-primary" />
            Flood Area Growth Prediction
          </CardTitle>
          <CardDescription>7-day forecast of affected area (km²)</CardDescription>
        </CardHeader>
        <CardContent>
          <div className="h-64">
            <ResponsiveContainer width="100%" height="100%">
              <BarChart data={floodGrowthData}>
                <CartesianGrid strokeDasharray="3 3" stroke="#1f2937" />
                <XAxis dataKey="day" tick={{ fill: '#9ca3af', fontSize: 12 }} stroke="#1f2937" />
                <YAxis tick={{ fill: '#9ca3af', fontSize: 12 }} stroke="#1f2937" unit=" km²" />
                <Tooltip
                  contentStyle={{
                    backgroundColor: '#111827',
                    border: '1px solid #1f2937',
                    borderRadius: '8px',
                    color: '#e5e7eb'
                  }}
                />
                <Bar
                  dataKey="area"
                  fill="#3b82f6"
                  radius={[4, 4, 0, 0]}
                  name="Affected Area"
                />
              </BarChart>
            </ResponsiveContainer>
          </div>
        </CardContent>
      </Card>

      {/* Prediction Summary */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
        <Card className="bg-card border-border glow-border-warning">
          <CardHeader className="pb-2">
            <CardTitle className="text-sm font-medium text-muted-foreground flex items-center gap-2">
              <Calendar className="h-4 w-4 text-warning" />
              Peak Flood Expected
            </CardTitle>
          </CardHeader>
          <CardContent>
            <p className="text-xl font-bold text-foreground">Tomorrow, 16:00</p>
            <p className="text-sm text-muted-foreground mt-1">Expected depth: 2.2m</p>
            <Badge variant="secondary" className="mt-2 bg-warning/20 text-warning border-warning/30">
              Prepare evacuation
            </Badge>
          </CardContent>
        </Card>

        <Card className="bg-card border-border">
          <CardHeader className="pb-2">
            <CardTitle className="text-sm font-medium text-muted-foreground flex items-center gap-2">
              <Waves className="h-4 w-4 text-primary" />
              Recession Expected
            </CardTitle>
          </CardHeader>
          <CardContent>
            <p className="text-xl font-bold text-foreground">In 4 days</p>
            <p className="text-sm text-muted-foreground mt-1">Gradual decrease predicted</p>
            <Badge variant="secondary" className="mt-2">
              Monitor continuously
            </Badge>
          </CardContent>
        </Card>

        <Card className="bg-card border-border">
          <CardHeader className="pb-2">
            <CardTitle className="text-sm font-medium text-muted-foreground flex items-center gap-2">
              <TrendingUp className="h-4 w-4 text-success" />
              Model Accuracy
            </CardTitle>
          </CardHeader>
          <CardContent>
            <p className="text-xl font-bold text-success">94.2%</p>
            <p className="text-sm text-muted-foreground mt-1">Based on historical data</p>
            <Badge variant="secondary" className="mt-2 bg-success/20 text-success border-success/30">
              High confidence
            </Badge>
          </CardContent>
        </Card>
      </div>
    </div>
  )
}
