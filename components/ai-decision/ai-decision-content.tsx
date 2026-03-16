'use client'

import { Brain, MapPin, Camera, Calculator, Lightbulb, Navigation, Scan, Route, Radar, Users, AlertTriangle, TrendingUp } from 'lucide-react'
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card'
import { Badge } from '@/components/ui/badge'
import { Progress } from '@/components/ui/progress'
import { victims, aiDecisionLog, priorityFactors } from '@/lib/mock-data'
import dynamic from 'next/dynamic'

const SlamMapComponent = dynamic(() => import('./slam-map-component'), { ssr: false })
const AStarMapComponent = dynamic(() => import('./astar-map-component'), { ssr: false })
const DwaMapComponent = dynamic(() => import('./dwa-map-component'), { ssr: false })

export function AIDecisionContent() {
  const sortedVictims = [...victims].sort((a, b) => b.priorityScore - a.priorityScore)

  return (
    <div className="space-y-6">
      <div>
        <h2 className="text-2xl font-bold text-foreground">AI Decision System</h2>
        <p className="text-muted-foreground">Understanding how AI makes rescue decisions</p>
      </div>

      {/* Navigation AI Section */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-4">
        <Card className="bg-card border-border">
          <CardHeader className="pb-3">
            <CardTitle className="text-foreground text-sm flex items-center gap-2">
              <Scan className="h-4 w-4 text-primary" />
              SLAM Mapping
            </CardTitle>
            <CardDescription>Simultaneous Localization and Mapping</CardDescription>
          </CardHeader>
          <CardContent>
            <div className="h-48 rounded-xl border border-border relative overflow-hidden">
              <SlamMapComponent />
            </div>
            <div className="mt-3 flex items-center justify-between text-xs">
              <span className="text-muted-foreground">Map Coverage</span>
              <div className="flex items-center gap-2">
                <Progress value={78} className="w-20 h-1" />
                <span className="text-foreground">78%</span>
              </div>
            </div>
          </CardContent>
        </Card>

        <Card className="bg-card border-border">
          <CardHeader className="pb-3">
            <CardTitle className="text-foreground text-sm flex items-center gap-2">
              <Route className="h-4 w-4 text-success" />
              A* Global Planning
            </CardTitle>
            <CardDescription>Optimal path calculation</CardDescription>
          </CardHeader>
          <CardContent>
            <div className="h-48 rounded-xl border border-border relative overflow-hidden">
              <AStarMapComponent />
            </div>
            <div className="mt-3 flex items-center justify-between text-xs">
              <span className="text-muted-foreground">Path Efficiency</span>
              <div className="flex items-center gap-2">
                <Progress value={94} className="w-20 h-1" />
                <span className="text-foreground">94%</span>
              </div>
            </div>
          </CardContent>
        </Card>

        <Card className="bg-card border-border">
          <CardHeader className="pb-3">
            <CardTitle className="text-foreground text-sm flex items-center gap-2">
              <Radar className="h-4 w-4 text-warning" />
              DWA Local Planning
            </CardTitle>
            <CardDescription>Dynamic Window Approach</CardDescription>
          </CardHeader>
          <CardContent>
            <div className="h-48 rounded-xl border border-border relative overflow-hidden">
              <DwaMapComponent />
            </div>
            <div className="mt-3 flex items-center justify-between text-xs">
              <span className="text-muted-foreground">Obstacle Avoidance</span>
              <Badge variant="default" className="text-xs">Active</Badge>
            </div>
          </CardContent>
        </Card>
      </div>

      {/* Victim Detection Section */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-4">
        <Card className="bg-card border-border">
          <CardHeader className="pb-3">
            <CardTitle className="text-foreground text-sm flex items-center gap-2">
              <Camera className="h-4 w-4 text-primary" />
              Victim Detection
            </CardTitle>
            <CardDescription>Real-time computer vision analysis</CardDescription>
          </CardHeader>
          <CardContent>
            <div className="h-48 rounded-xl bg-secondary/50 border border-border relative overflow-hidden">
              {/* Simulated camera feed */}
              <div className="absolute inset-0 bg-gradient-to-br from-secondary to-background" />
              
              {/* Detection box */}
              <div className="absolute top-1/4 left-1/3 w-24 h-32 border-2 border-success rounded-lg">
                <div className="absolute -top-6 left-0 bg-success text-success-foreground text-xs px-2 py-0.5 rounded">
                  Person: 94%
                </div>
              </div>
              
              {/* Secondary detection */}
              <div className="absolute bottom-1/4 right-1/4 w-16 h-20 border-2 border-warning rounded-lg opacity-70">
                <div className="absolute -top-5 left-0 bg-warning text-warning-foreground text-xs px-1.5 py-0.5 rounded">
                  Person: 67%
                </div>
              </div>

              {/* Camera overlay info */}
              <div className="absolute top-2 left-2 text-xs font-mono text-success flex items-center gap-1">
                <span className="w-2 h-2 bg-success rounded-full animate-pulse"></span>
                REC
              </div>
              <div className="absolute top-2 right-2 text-xs font-mono text-muted-foreground">
                CAM-R1
              </div>
              <div className="absolute bottom-2 left-2 text-xs font-mono text-muted-foreground">
                1920x1080 | 30fps
              </div>
            </div>
            
            <div className="mt-4 space-y-2">
              <div className="flex items-center justify-between text-sm">
                <span className="text-muted-foreground">Detection Confidence</span>
                <span className="font-semibold text-success">94%</span>
              </div>
              <Progress value={94} className="h-2" />
              <div className="flex items-center gap-4 text-xs text-muted-foreground mt-2">
                <span>Model: YOLOv8</span>
                <span>Inference: 23ms</span>
                <span>Detections: 2</span>
              </div>
            </div>
          </CardContent>
        </Card>

        <Card className="bg-card border-border">
          <CardHeader className="pb-3">
            <CardTitle className="text-foreground text-sm flex items-center gap-2">
              <Calculator className="h-4 w-4 text-warning" />
              Priority Scoring
            </CardTitle>
            <CardDescription>Multi-factor rescue priority calculation</CardDescription>
          </CardHeader>
          <CardContent>
            <div className="space-y-3 mb-4">
              {priorityFactors.map((factor) => (
                <div key={factor.factor} className="space-y-1">
                  <div className="flex items-center justify-between text-sm">
                    <span className="text-muted-foreground">{factor.factor}</span>
                    <div className="flex items-center gap-2">
                      <Badge variant={factor.value === 'High' ? 'destructive' : factor.value === 'Medium' ? 'default' : 'secondary'} className="text-xs">
                        {factor.value}
                      </Badge>
                      <span className="text-foreground font-mono text-xs w-8">{factor.weight}%</span>
                    </div>
                  </div>
                  <Progress value={factor.weight * 3} className="h-1" />
                </div>
              ))}
            </div>

            <div className="border-t border-border pt-3">
              <h4 className="text-sm font-medium text-foreground mb-2 flex items-center gap-2">
                <Users className="h-4 w-4 text-primary" />
                Priority Ranking
              </h4>
              <div className="space-y-2">
                {sortedVictims.slice(0, 3).map((victim, index) => (
                  <div
                    key={victim.id}
                    className={`flex items-center justify-between p-2 rounded-lg ${
                      index === 0 ? 'bg-danger/10 border border-danger/30' : 'bg-secondary/50'
                    }`}
                  >
                    <div className="flex items-center gap-2">
                      <span className={`text-xs font-bold ${index === 0 ? 'text-danger' : 'text-muted-foreground'}`}>
                        #{index + 1}
                      </span>
                      <span className="font-mono text-sm text-foreground">{victim.id}</span>
                      <Badge variant={victim.status === 'Critical' ? 'destructive' : 'secondary'} className="text-xs">
                        {victim.status}
                      </Badge>
                    </div>
                    <span className={`font-bold ${index === 0 ? 'text-danger' : 'text-foreground'}`}>
                      {victim.priorityScore}
                    </span>
                  </div>
                ))}
              </div>
            </div>
          </CardContent>
        </Card>
      </div>

      {/* AI Explanation Panel */}
      <Card className="bg-card border-border glow-border-primary">
        <CardHeader className="pb-3">
          <CardTitle className="text-foreground flex items-center gap-2">
            <Lightbulb className="h-5 w-5 text-primary" />
            AI Decision Log
          </CardTitle>
          <CardDescription>Real-time explanations of autonomous decisions</CardDescription>
        </CardHeader>
        <CardContent>
          <div className="space-y-3">
            {aiDecisionLog.map((log) => (
              <div
                key={log.id}
                className="p-4 rounded-xl bg-secondary/50 border border-border hover:border-primary/30 transition-colors"
              >
                <div className="flex items-start gap-4">
                  <div className="h-10 w-10 rounded-xl bg-primary/10 flex items-center justify-center flex-shrink-0">
                    <Brain className="h-5 w-5 text-primary" />
                  </div>
                  <div className="flex-1">
                    <div className="flex items-center gap-2 mb-1">
                      <Badge variant="outline" className="font-mono">{log.robot}</Badge>
                      <span className="font-semibold text-foreground">{log.action}</span>
                    </div>
                    <p className="text-sm text-muted-foreground">{log.reason}</p>
                    <span className="text-xs text-muted-foreground mt-2 block">{log.timestamp}</span>
                  </div>
                  <TrendingUp className="h-4 w-4 text-success flex-shrink-0" />
                </div>
              </div>
            ))}
          </div>
        </CardContent>
      </Card>
    </div>
  )
}
