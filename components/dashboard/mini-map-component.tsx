'use client'

import { useEffect, useRef } from 'react'
import L from 'leaflet'
import 'leaflet/dist/leaflet.css'
import type { Robot, Victim } from '@/lib/mock-data'

interface MiniMapComponentProps {
  robots: Robot[]
  victims: Victim[]
}

export default function MiniMapComponent({ robots, victims }: MiniMapComponentProps) {
  const mapRef = useRef<L.Map | null>(null)
  const mapContainerRef = useRef<HTMLDivElement>(null)

  const center: [number, number] = [14.5990, 120.9845]

  useEffect(() => {
    if (!mapContainerRef.current || mapRef.current) return

    mapRef.current = L.map(mapContainerRef.current, {
      center,
      zoom: 15,
      zoomControl: false,
      attributionControl: false,
      dragging: false,
      scrollWheelZoom: false,
      doubleClickZoom: false
    })

    L.tileLayer('https://{s}.basemaps.cartocdn.com/rastertiles/voyager/{z}/{x}/{y}{r}.png', {
      maxZoom: 19,
      subdomains: 'abcd'
    }).addTo(mapRef.current)

    // Add robot markers with robot icons
    robots.forEach(robot => {
      const statusColor = robot.status === 'online' ? '#22c55e' : robot.status === 'warning' ? '#f59e0b' : '#6b7280'
      const robotIcon = L.divIcon({
        className: 'custom-div-icon',
        html: `<div style="
          background: ${statusColor};
          width: 20px;
          height: 20px;
          border-radius: 50%;
          box-shadow: 0 0 8px ${statusColor}80;
          border: 2px solid #ffffff;
          display: flex;
          align-items: center;
          justify-content: center;
        ">
          <svg xmlns="http://www.w3.org/2000/svg" width="10" height="10" viewBox="0 0 24 24" fill="white">
            <circle cx="12" cy="8" r="4"/>
            <rect x="8" y="14" width="8" height="6" rx="1"/>
          </svg>
        </div>`,
        iconSize: [20, 20],
        iconAnchor: [10, 10]
      })

      L.marker([robot.location.lat, robot.location.lng], { icon: robotIcon })
        .addTo(mapRef.current!)
    })

    // Add victim markers as points
    victims.filter(v => v.status !== 'Rescued').forEach(victim => {
      const statusColor = victim.status === 'Critical' ? '#ef4444' : victim.status === 'En Route' ? '#3b82f6' : '#f59e0b'
      const victimIcon = L.divIcon({
        className: 'custom-div-icon',
        html: `<div style="
          background: ${statusColor};
          width: 12px;
          height: 12px;
          border-radius: 50%;
          box-shadow: 0 0 6px ${statusColor}90;
          border: 2px solid #ffffff;
        "></div>`,
        iconSize: [12, 12],
        iconAnchor: [6, 6]
      })

      L.marker([victim.location.lat, victim.location.lng], { icon: victimIcon })
        .addTo(mapRef.current!)
    })

    return () => {
      if (mapRef.current) {
        mapRef.current.remove()
        mapRef.current = null
      }
    }
  }, [robots, victims])

  return <div ref={mapContainerRef} className="h-full w-full rounded-lg" />
}
