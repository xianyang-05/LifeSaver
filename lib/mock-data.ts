export interface Robot {
  id: string
  name: string
  status: 'online' | 'offline' | 'warning'
  battery: number
  location: { lat: number; lng: number }
  mode: 'Auto' | 'Manual'
  missionStatus: 'Active' | 'Idle' | 'Returning' | 'Charging'
  speed: number
  lastUpdate: string
}

export interface Victim {
  id: string
  location: { lat: number; lng: number }
  detectionConfidence: number
  waterDepth: number
  priorityScore: number
  status: 'Detected' | 'En Route' | 'Rescued' | 'Critical'
  detectedAt: string
  assignedRobot?: string
}

export interface Alert {
  id: string
  type: 'battery' | 'communication' | 'collision' | 'victim' | 'system'
  message: string
  severity: 'critical' | 'warning' | 'info'
  timestamp: string
  robotId?: string
}

export interface SystemMetrics {
  cpuUsage: number
  memoryUsage: number
  sensorHealth: number
  cameraStatus: 'Online' | 'Offline' | 'Degraded'
  communicationSignal: number
}

export const robots: Robot[] = [
  {
    id: 'R1',
    name: 'AmphiBot Alpha',
    status: 'online',
    battery: 87,
    location: { lat: 14.6020, lng: 120.9810 },
    mode: 'Auto',
    missionStatus: 'Active',
    speed: 2.5,
    lastUpdate: '2 min ago'
  },
  {
    id: 'R2',
    name: 'AmphiBot Beta',
    status: 'online',
    battery: 64,
    location: { lat: 14.5970, lng: 120.9880 },
    mode: 'Auto',
    missionStatus: 'Active',
    speed: 1.8,
    lastUpdate: '1 min ago'
  },
  {
    id: 'R3',
    name: 'AmphiBot Gamma',
    status: 'warning',
    battery: 23,
    location: { lat: 14.5940, lng: 120.9830 },
    mode: 'Manual',
    missionStatus: 'Returning',
    speed: 0.5,
    lastUpdate: '30 sec ago'
  },
  {
    id: 'R4',
    name: 'AmphiBot Delta',
    status: 'offline',
    battery: 5,
    location: { lat: 14.6005, lng: 120.9900 },
    mode: 'Auto',
    missionStatus: 'Charging',
    speed: 0,
    lastUpdate: '15 min ago'
  }
]

export const victims: Victim[] = [
  {
    id: 'V1',
    location: { lat: 14.6035, lng: 120.9825 },
    detectionConfidence: 94,
    waterDepth: 1.2,
    priorityScore: 92,
    status: 'En Route',
    detectedAt: '5 min ago',
    assignedRobot: 'R1'
  },
  {
    id: 'V2',
    location: { lat: 14.5955, lng: 120.9865 },
    detectionConfidence: 87,
    waterDepth: 0.8,
    priorityScore: 78,
    status: 'Detected',
    detectedAt: '8 min ago'
  },
  {
    id: 'V3',
    location: { lat: 14.5985, lng: 120.9795 },
    detectionConfidence: 98,
    waterDepth: 1.8,
    priorityScore: 95,
    status: 'Critical',
    detectedAt: '2 min ago',
    assignedRobot: 'R2'
  },
  {
    id: 'V4',
    location: { lat: 14.6010, lng: 120.9870 },
    detectionConfidence: 76,
    waterDepth: 0.5,
    priorityScore: 45,
    status: 'Rescued',
    detectedAt: '25 min ago'
  }
]

export const alerts: Alert[] = [
  {
    id: 'A1',
    type: 'victim',
    message: 'Critical victim detected in Sector 7',
    severity: 'critical',
    timestamp: '2 min ago',
    robotId: 'R2'
  },
  {
    id: 'A2',
    type: 'battery',
    message: 'R3 battery critically low (23%)',
    severity: 'warning',
    timestamp: '5 min ago',
    robotId: 'R3'
  },
  {
    id: 'A3',
    type: 'communication',
    message: 'Communication degraded with R4',
    severity: 'critical',
    timestamp: '12 min ago',
    robotId: 'R4'
  },
  {
    id: 'A4',
    type: 'collision',
    message: 'Obstacle detected - R1 rerouting',
    severity: 'info',
    timestamp: '15 min ago',
    robotId: 'R1'
  },
  {
    id: 'A5',
    type: 'system',
    message: 'Flood level rising in Zone B',
    severity: 'warning',
    timestamp: '20 min ago'
  }
]

export const systemMetrics: SystemMetrics = {
  cpuUsage: 67,
  memoryUsage: 54,
  sensorHealth: 98,
  cameraStatus: 'Online',
  communicationSignal: 85
}

export const floodPredictionData = [
  { time: '00:00', depth: 0.5, predicted: 0.5 },
  { time: '04:00', depth: 0.8, predicted: 0.9 },
  { time: '08:00', depth: 1.2, predicted: 1.4 },
  { time: '12:00', depth: 1.5, predicted: 1.8 },
  { time: '16:00', depth: 1.8, predicted: 2.2 },
  { time: '20:00', depth: null, predicted: 2.5 },
  { time: '24:00', depth: null, predicted: 2.8 }
]

export const floodGrowthData = [
  { day: 'Day 1', area: 12 },
  { day: 'Day 2', area: 28 },
  { day: 'Day 3', area: 45 },
  { day: 'Day 4', area: 62 },
  { day: 'Day 5', area: 78 },
  { day: 'Day 6', area: 85 },
  { day: 'Day 7', area: 72 }
]

export const aiDecisionLog = [
  {
    id: 1,
    robot: 'R2',
    action: 'Rerouted to Sector 7',
    reason: 'Flood current increased by 40% in original path. Victim V3 has higher priority score (95).',
    timestamp: '2 min ago'
  },
  {
    id: 2,
    robot: 'R1',
    action: 'Speed reduced to 1.5 m/s',
    reason: 'Debris detected ahead. Adjusting velocity for safe navigation.',
    timestamp: '8 min ago'
  },
  {
    id: 3,
    robot: 'R3',
    action: 'Returning to base',
    reason: 'Battery level critical (23%). Nearest charging station at base.',
    timestamp: '10 min ago'
  }
]

export const priorityFactors = [
  { factor: 'Water Depth', weight: 30, value: 'High' },
  { factor: 'Distance', weight: 25, value: 'Medium' },
  { factor: 'Environment Risk', weight: 25, value: 'High' },
  { factor: 'Waiting Time', weight: 20, value: 'Low' }
]
