'use client'

import { useEffect, useRef } from 'react'
import L from 'leaflet'
import 'leaflet/dist/leaflet.css'
import type { Robot, Victim } from '@/lib/mock-data'

interface MapComponentProps {
  robots: Robot[]
  victims: Victim[]
  selectedRobot: string | null
  selectedVictim: string | null
  onRobotSelect: (robotId: string) => void
  onVictimSelect: (victimId: string) => void
}

export default function MapComponent({ 
  robots, 
  victims, 
  selectedRobot, 
  selectedVictim,
  onRobotSelect,
  onVictimSelect 
}: MapComponentProps) {
  const mapRef = useRef<L.Map | null>(null)
  const mapContainerRef = useRef<HTMLDivElement>(null)
  const markersRef = useRef<{ [key: string]: L.Marker }>({})

  // Center coordinates (Manila, Philippines area)
  const center: [number, number] = [14.5995, 120.9842]

  useEffect(() => {
    if (!mapContainerRef.current || mapRef.current) return

    // Initialize map
    mapRef.current = L.map(mapContainerRef.current, {
      center,
      zoom: 16,
      zoomControl: true,
      attributionControl: false
    })

    // Add Google Maps-like tile layer
    L.tileLayer('https://{s}.basemaps.cartocdn.com/rastertiles/voyager/{z}/{x}/{y}{r}.png', {
      maxZoom: 19,
      subdomains: 'abcd'
    }).addTo(mapRef.current)

    // Add hazard zones
    const hazardZone1 = L.circle([14.6010, 120.9830], {
      color: '#ef4444',
      fillColor: '#ef4444',
      fillOpacity: 0.2,
      radius: 80,
      weight: 2
    }).addTo(mapRef.current)
    hazardZone1.bindPopup('<b>Hazard Zone A</b><br>High flood current')

    const hazardZone2 = L.circle([14.5960, 120.9870], {
      color: '#f59e0b',
      fillColor: '#f59e0b',
      fillOpacity: 0.15,
      radius: 60,
      weight: 2
    }).addTo(mapRef.current)
    hazardZone2.bindPopup('<b>Hazard Zone B</b><br>Debris detected')

    return () => {
      if (mapRef.current) {
        mapRef.current.remove()
        mapRef.current = null
      }
    }
  }, [])

  // Update robot markers
  useEffect(() => {
    if (!mapRef.current) return

    robots.forEach(robot => {
      const isSelected = selectedRobot === robot.id
      const statusColor = robot.status === 'online' ? '#22c55e' : robot.status === 'warning' ? '#f59e0b' : '#6b7280'
      
      const robotIcon = L.divIcon({
        className: 'custom-div-icon',
        html: `
          <div style="position: relative;">
            <div style="
              background: ${statusColor};
              width: ${isSelected ? '40px' : '32px'};
              height: ${isSelected ? '40px' : '32px'};
              border-radius: 50%;
              display: flex;
              align-items: center;
              justify-content: center;
              box-shadow: 0 0 ${isSelected ? '20px' : '12px'} ${statusColor}80, 0 2px 8px rgba(0,0,0,0.3);
              border: ${isSelected ? '4px' : '3px'} solid ${isSelected ? '#3b82f6' : '#ffffff'};
              transition: all 0.3s ease;
            ">
              <svg xmlns="http://www.w3.org/2000/svg" width="${isSelected ? '20' : '16'}" height="${isSelected ? '20' : '16'}" viewBox="0 0 24 24" fill="white" stroke="white" stroke-width="0">
                <circle cx="12" cy="8" r="4"/>
                <rect x="8" y="14" width="8" height="6" rx="1"/>
                <rect x="5" y="14" width="3" height="4" rx="1"/>
                <rect x="16" y="14" width="3" height="4" rx="1"/>
              </svg>
            </div>
            <div style="
              position: absolute;
              top: -28px;
              left: 50%;
              transform: translateX(-50%);
              background: rgba(17, 24, 39, 0.95);
              color: ${statusColor};
              padding: 3px 8px;
              border-radius: 4px;
              font-size: 11px;
              font-weight: bold;
              font-family: monospace;
              white-space: nowrap;
              border: 1px solid ${statusColor}50;
            ">${robot.id}</div>
          </div>`,
        iconSize: [isSelected ? 40 : 32, isSelected ? 40 : 32],
        iconAnchor: [isSelected ? 20 : 16, isSelected ? 20 : 16]
      })

      if (markersRef.current[robot.id]) {
        markersRef.current[robot.id].setLatLng([robot.location.lat, robot.location.lng])
        markersRef.current[robot.id].setIcon(robotIcon)
      } else {
        const marker = L.marker([robot.location.lat, robot.location.lng], { icon: robotIcon })
          .addTo(mapRef.current!)
          .bindPopup(`
            <div style="min-width: 160px; font-family: system-ui;">
              <b style="color: #3b82f6; font-size: 14px;">${robot.name}</b><br>
              <div style="margin-top: 6px;">
                <span style="color: ${statusColor}; font-weight: bold;">
                  ${robot.status.toUpperCase()}
                </span><br>
                <span style="color: #6b7280;">Battery:</span> ${Math.round(robot.battery)}%<br>
                <span style="color: #6b7280;">Speed:</span> ${robot.speed} m/s<br>
                <span style="color: #6b7280;">Mode:</span> ${robot.mode}<br>
                <span style="color: #6b7280;">Mission:</span> ${robot.missionStatus}
              </div>
            </div>
          `)
          .on('click', () => onRobotSelect(robot.id))
        markersRef.current[robot.id] = marker
      }
    })
  }, [robots, selectedRobot, onRobotSelect])

  // Update victim markers
  useEffect(() => {
    if (!mapRef.current) return

    victims.filter(v => v.status !== 'Rescued').forEach(victim => {
      const markerId = `victim-${victim.id}`
      const isSelected = selectedVictim === victim.id
      const statusColor = victim.status === 'Critical' ? '#ef4444' : victim.status === 'En Route' ? '#3b82f6' : '#f59e0b'
      
      const victimIcon = L.divIcon({
        className: 'custom-div-icon',
        html: `
          <div style="position: relative;">
            <div style="
              background: ${statusColor};
              width: ${isSelected ? '24px' : '18px'};
              height: ${isSelected ? '24px' : '18px'};
              border-radius: 50%;
              box-shadow: 0 0 ${isSelected ? '16px' : '10px'} ${statusColor}90, 0 2px 6px rgba(0,0,0,0.3);
              border: ${isSelected ? '3px' : '2px'} solid #ffffff;
              animation: victimPulse ${victim.status === 'Critical' ? '0.8s' : '1.5s'} ease-in-out infinite;
            "></div>
            <div style="
              position: absolute;
              top: -24px;
              left: 50%;
              transform: translateX(-50%);
              background: rgba(17, 24, 39, 0.95);
              color: ${statusColor};
              padding: 2px 6px;
              border-radius: 4px;
              font-size: 10px;
              font-weight: bold;
              font-family: monospace;
              border: 1px solid ${statusColor}50;
            ">${victim.id}</div>
          </div>`,
        iconSize: [isSelected ? 24 : 18, isSelected ? 24 : 18],
        iconAnchor: [isSelected ? 12 : 9, isSelected ? 12 : 9]
      })

      if (markersRef.current[markerId]) {
        markersRef.current[markerId].setIcon(victimIcon)
      } else {
        const marker = L.marker([victim.location.lat, victim.location.lng], { icon: victimIcon })
          .addTo(mapRef.current!)
          .bindPopup(`
            <div style="min-width: 140px; font-family: system-ui;">
              <b style="color: ${statusColor}; font-size: 14px;">Victim ${victim.id}</b><br>
              <div style="margin-top: 6px;">
                Status: <span style="color: ${statusColor}; font-weight: bold;">${victim.status}</span><br>
                <span style="color: #6b7280;">Priority:</span> ${victim.priorityScore}<br>
                <span style="color: #6b7280;">Water Depth:</span> ${victim.waterDepth}m<br>
                <span style="color: #6b7280;">Confidence:</span> ${victim.detectionConfidence}%
                ${victim.assignedRobot ? `<br><span style="color: #6b7280;">Assigned:</span> ${victim.assignedRobot}` : ''}
              </div>
            </div>
          `)
          .on('click', () => onVictimSelect(victim.id))
        markersRef.current[markerId] = marker
      }
    })
  }, [victims, selectedVictim, onVictimSelect])

  // Pan to selected robot
  useEffect(() => {
    if (!mapRef.current || !selectedRobot) return
    const robot = robots.find(r => r.id === selectedRobot)
    if (robot) {
      mapRef.current.panTo([robot.location.lat, robot.location.lng], { animate: true })
    }
  }, [selectedRobot, robots])

  // Pan to selected victim
  useEffect(() => {
    if (!mapRef.current || !selectedVictim) return
    const victim = victims.find(v => v.id === selectedVictim)
    if (victim) {
      mapRef.current.panTo([victim.location.lat, victim.location.lng], { animate: true })
    }
  }, [selectedVictim, victims])

  return (
    <>
      <style jsx global>{`
        @keyframes victimPulse {
          0%, 100% { transform: scale(1); opacity: 1; }
          50% { transform: scale(1.15); opacity: 0.8; }
        }
        .leaflet-popup-content-wrapper {
          background: rgba(255, 255, 255, 0.98);
          color: #1f2937;
          border-radius: 8px;
          box-shadow: 0 4px 20px rgba(0,0,0,0.15);
        }
        .leaflet-popup-tip {
          background: rgba(255, 255, 255, 0.98);
        }
        .leaflet-popup-close-button {
          color: #6b7280 !important;
        }
        .leaflet-control-zoom a {
          background: rgba(255, 255, 255, 0.95) !important;
          color: #374151 !important;
          border-color: rgba(0, 0, 0, 0.1) !important;
        }
        .leaflet-control-zoom a:hover {
          background: rgba(59, 130, 246, 0.1) !important;
        }
      `}</style>
      <div ref={mapContainerRef} className="h-full w-full rounded-xl" />
    </>
  )
}
