'use client'

import { useEffect, useRef, useState } from 'react'
import L from 'leaflet'
import 'leaflet/dist/leaflet.css'
import type { Boat, Victim } from '@/lib/mock-data'

// Shared boat icon SVG used across dashboard and live map
const BOAT_SVG = `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 64 64" fill="none">
  <ellipse cx="32" cy="44" rx="26" ry="10" fill="FILL_COLOR" opacity="0.25"/>
  <path d="M8 40 C8 40 12 52 32 52 C52 52 56 40 56 40 L54 42 C54 42 50 50 32 50 C14 50 10 42 10 42 Z" fill="FILL_COLOR" stroke="#fff" stroke-width="1.5"/>
  <rect x="28" y="16" width="4" height="24" rx="2" fill="#fff" opacity="0.9"/>
  <path d="M32 16 L48 28 L32 26 Z" fill="FILL_COLOR" stroke="#fff" stroke-width="0.8" opacity="0.9"/>
  <circle cx="32" cy="14" r="3" fill="#fff" opacity="0.8"/>
</svg>`

function getBoatIcon(color: string, size: number) {
  const svg = BOAT_SVG.replace(/FILL_COLOR/g, color)
  return L.divIcon({
    className: 'custom-div-icon',
    html: `<div style="
      width: ${size}px;
      height: ${size}px;
      filter: drop-shadow(0 0 6px ${color}80);
      animation: boatBob 3s ease-in-out infinite;
    ">${svg}</div>`,
    iconSize: [size, size],
    iconAnchor: [size / 2, size / 2]
  })
}

interface MiniMapComponentProps {
  boats: Boat[]
  victims: Victim[]
}

export default function MiniMapComponent({ boats, victims }: MiniMapComponentProps) {
  const mapRef = useRef<L.Map | null>(null)
  const mapContainerRef = useRef<HTMLDivElement>(null)
  const markersRef = useRef<{ [key: string]: L.Marker }>({})
  const routesRef = useRef<{ [key: string]: L.Polyline }>({})
  const animFrameRef = useRef<number | null>(null)
  const positionsRef = useRef<{ [key: string]: { lat: number; lng: number } }>({})

  const center: [number, number] = [5.4141, 100.3288]

  useEffect(() => {
    if (!mapContainerRef.current || mapRef.current) return

    mapRef.current = L.map(mapContainerRef.current, {
      center,
      zoom: 15,
      zoomControl: true,
      attributionControl: false,
      dragging: true,
      scrollWheelZoom: true,
      doubleClickZoom: true
    })

    L.tileLayer('https://{s}.basemaps.cartocdn.com/dark_all/{z}/{x}/{y}{r}.png', {
      maxZoom: 19,
      subdomains: 'abcd'
    }).addTo(mapRef.current)

    // Add hazard zones
    const hazardZones = [
      { loc: [5.4155, 100.3265] as [number, number], radius: 180, label: 'Zone A' },
      { loc: [5.4120, 100.3305] as [number, number], radius: 140, label: 'Zone B' },
      { loc: [5.4148, 100.3315] as [number, number], radius: 120, label: 'Zone C' },
    ]
    hazardZones.forEach(zone => {
      L.circle(zone.loc, {
        radius: zone.radius,
        color: '#ef4444',
        fillColor: '#ef4444',
        fillOpacity: 0.18,
        weight: 1.5,
        opacity: 0.7,
        dashArray: '4 3'
      }).addTo(mapRef.current!).bindTooltip(zone.label, { permanent: true, className: 'leaflet-small-tooltip', direction: 'top', offset: [0, -5] })
    })

    // Inject boat animation styles
    const style = document.createElement('style')
    style.id = 'boat-animation-style'
    style.textContent = `
      @keyframes boatBob {
        0%, 100% { transform: translateY(0) rotate(-2deg); }
        50% { transform: translateY(-3px) rotate(2deg); }
      }
    `
    if (!document.getElementById('boat-animation-style')) {
      document.head.appendChild(style)
    }

    return () => {
      if (mapRef.current) {
        mapRef.current.remove()
        mapRef.current = null
      }
      const existingStyle = document.getElementById('boat-animation-style')
      if (existingStyle) existingStyle.remove()
    }
  }, [])

  useEffect(() => {
    if (!mapRef.current) return

    // Clear old markers before recreating
    Object.values(markersRef.current).forEach(m => m.remove())
    Object.values(routesRef.current).forEach(l => l.remove())
    markersRef.current = {}
    routesRef.current = {}
    if (animFrameRef.current) cancelAnimationFrame(animFrameRef.current)

    // Initialize boat positions
    boats.forEach(boat => {
      if (!positionsRef.current[boat.id]) {
        positionsRef.current[boat.id] = { ...boat.location }
      }
    })

    // Add boat boat markers
    boats.forEach(boat => {
      const statusColor = boat.status === 'online' ? '#22c55e' : boat.status === 'warning' ? '#f59e0b' : '#6b7280'
      const boatIcon = getBoatIcon(statusColor, 36)

      const marker = L.marker([boat.location.lat, boat.location.lng], { icon: boatIcon })
        .addTo(mapRef.current!)
      markersRef.current[boat.id] = marker

      // Add label
      const labelIcon = L.divIcon({
        className: 'custom-div-icon',
        html: `<div style="
          background: rgba(17, 24, 39, 0.9);
          color: ${statusColor};
          padding: 2px 6px;
          border-radius: 4px;
          font-size: 10px;
          font-weight: bold;
          font-family: monospace;
          border: 1px solid ${statusColor}50;
          white-space: nowrap;
          transform: translateX(-50%);
        ">${boat.id}</div>`,
        iconSize: [40, 16],
        iconAnchor: [20, -4]
      })
      markersRef.current[`label-${boat.id}`] = L.marker([boat.location.lat, boat.location.lng], { icon: labelIcon, interactive: false }).addTo(mapRef.current!)

      // Add route line to assigned victim
      const assignedVictim = victims.find(v => v.assignedBoat === boat.id && v.status !== 'Rescued')
      if (assignedVictim && boat.status !== 'offline') {
        // Glow line 
        routesRef.current[`${boat.id}-glow`] = L.polyline(
          [[boat.location.lat, boat.location.lng], [assignedVictim.location.lat, assignedVictim.location.lng]],
          { color: statusColor, weight: 6, opacity: 0.15, lineCap: 'round' }
        ).addTo(mapRef.current!)

        // Dashed route
        routesRef.current[boat.id] = L.polyline(
          [[boat.location.lat, boat.location.lng], [assignedVictim.location.lat, assignedVictim.location.lng]],
          { color: statusColor, weight: 2, opacity: 0.8, dashArray: '8 5', lineCap: 'round' }
        ).addTo(mapRef.current!)
      }
    })

    // Add victim markers as points
    victims.filter(v => v.status !== 'Rescued').forEach(victim => {
      const statusColor = victim.status === 'Critical' ? '#ef4444' : victim.status === 'En Route' ? '#3b82f6' : '#f59e0b'
      const victimIcon = L.divIcon({
        className: 'custom-div-icon',
        html: `<div style="
          background: ${statusColor};
          width: 20px;
          height: 20px;
          border-radius: 50%;
          box-shadow: 0 0 6px ${statusColor}90;
          border: 2px solid #ffffff;
          display: flex;
          align-items: center;
          justify-content: center;
          color: white;
        ">
          <svg xmlns="http://www.w3.org/2000/svg" width="12" height="12" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round">
            <circle cx="12" cy="7" r="4"/><path d="M6 21v-2a4 4 0 0 1 4-4h4a4 4 0 0 1 4 4v2"/>
          </svg>
        </div>`,
        iconSize: [20, 20],
        iconAnchor: [10, 10]
      })

      L.marker([victim.location.lat, victim.location.lng], { icon: victimIcon })
        .addTo(mapRef.current!)
    })

    // Animate boats moving slowly toward their destinations
    const SPEED = 0.0000001 // Very slow movement per frame
    const animate = () => {
      boats.forEach(boat => {
        if (boat.status === 'offline') return
        const assignedVictim = victims.find(v => v.assignedBoat === boat.id && v.status !== 'Rescued')
        if (!assignedVictim) return

        const pos = positionsRef.current[boat.id]
        if (!pos) return

        const targetLat = assignedVictim.location.lat
        const targetLng = assignedVictim.location.lng
        const dLat = targetLat - pos.lat
        const dLng = targetLng - pos.lng
        const dist = Math.sqrt(dLat * dLat + dLng * dLng)

        if (dist < 0.0002) return // Close enough, stop

        // Move toward target slowly
        const ratio = SPEED / dist
        pos.lat += dLat * ratio
        pos.lng += dLng * ratio

        // Update marker position
        if (markersRef.current[boat.id]) {
          markersRef.current[boat.id].setLatLng([pos.lat, pos.lng])
        }
        if (markersRef.current[`label-${boat.id}`]) {
          markersRef.current[`label-${boat.id}`].setLatLng([pos.lat, pos.lng])
        }

        // Update route lines
        if (routesRef.current[boat.id]) {
          routesRef.current[boat.id].setLatLngs([[pos.lat, pos.lng], [targetLat, targetLng]])
        }
        if (routesRef.current[`${boat.id}-glow`]) {
          routesRef.current[`${boat.id}-glow`].setLatLngs([[pos.lat, pos.lng], [targetLat, targetLng]])
        }
      })

      animFrameRef.current = requestAnimationFrame(animate)
    }
    animFrameRef.current = requestAnimationFrame(animate)

    return () => {
      if (animFrameRef.current) cancelAnimationFrame(animFrameRef.current)
      Object.values(markersRef.current).forEach(m => m.remove())
      Object.values(routesRef.current).forEach(l => l.remove())
    }
  }, [boats, victims])

  return <div ref={mapContainerRef} className="h-full w-full rounded-lg" />
}
