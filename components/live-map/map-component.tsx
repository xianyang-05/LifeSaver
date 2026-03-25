'use client'

import { useEffect, useRef } from 'react'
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

function getBoatIcon(color: string, size: number, isSelected: boolean) {
  const svg = BOAT_SVG.replace(/FILL_COLOR/g, color)
  return L.divIcon({
    className: 'custom-div-icon',
    html: `<div style="
      width: ${size}px;
      height: ${size}px;
      filter: drop-shadow(0 0 6px ${color}80);
      animation: boatBob 3s ease-in-out infinite;
      ${isSelected ? `outline: 2px solid ${color}; outline-offset: 4px; border-radius: 50%;` : ''}
    ">${svg}</div>`,
    iconSize: [size, size],
    iconAnchor: [size / 2, size / 2]
  })
}

interface MapComponentProps {
  boats: Boat[]
  victims: Victim[]
  selectedBoat: string | null
  selectedVictim: string | null
  onBoatSelect: (boatId: string) => void
  onVictimSelect: (victimId: string) => void
}

export default function MapComponent({ 
  boats, 
  victims, 
  selectedBoat, 
  selectedVictim,
  onBoatSelect,
  onVictimSelect 
}: MapComponentProps) {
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
    style.textContent = `
      @keyframes boatBob {
        0%, 100% { transform: translateY(0) rotate(-2deg); }
        50% { transform: translateY(-3px) rotate(2deg); }
      }
      .leaflet-popup-content-wrapper {
        background: rgba(17, 24, 39, 0.97);
        color: #e5e7eb;
        border-radius: 8px;
        box-shadow: 0 4px 20px rgba(0,0,0,0.4);
        border: 1px solid rgba(255,255,255,0.1);
      }
      .leaflet-popup-tip {
        background: rgba(17, 24, 39, 0.97);
      }
      .leaflet-popup-close-button {
        color: #9ca3af !important;
      }
    `
    document.head.appendChild(style)

    return () => {
      if (mapRef.current) {
        mapRef.current.remove()
        mapRef.current = null
      }
      style.remove()
    }
  }, [])

  useEffect(() => {
    if (!mapRef.current) return

    // Initialize boat positions
    boats.forEach(boat => {
      if (!positionsRef.current[boat.id]) {
        positionsRef.current[boat.id] = { ...boat.location }
      }
    })

    // Update markers and labels
    boats.forEach(boat => {
      const isSelected = selectedBoat === boat.id
      const statusColor = boat.status === 'online' ? '#22c55e' : boat.status === 'warning' ? '#f59e0b' : '#6b7280'
      const pos = positionsRef.current[boat.id]
      const boatIcon = getBoatIcon(statusColor, 36, isSelected)

      if (markersRef.current[boat.id]) {
        markersRef.current[boat.id].setIcon(boatIcon)
      } else {
        const marker = L.marker([pos.lat, pos.lng], { icon: boatIcon })
          .addTo(mapRef.current!)
          .on('click', () => onBoatSelect(boat.id))
        
        // Match dashboard popup logic - we won't add fancy popup, it just selects it
        markersRef.current[boat.id] = marker
      }

      // Add label exactly like dashboard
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

      if (markersRef.current[`label-${boat.id}`]) {
        markersRef.current[`label-${boat.id}`].setIcon(labelIcon)
      } else {
        markersRef.current[`label-${boat.id}`] = L.marker([pos.lat, pos.lng], { icon: labelIcon, interactive: false }).addTo(mapRef.current!)
      }
    })

    // Draw route lines
    Object.values(routesRef.current).forEach(line => line.remove())
    routesRef.current = {}

    boats.forEach(boat => {
      const assignedVictim = victims.find(v => v.assignedBoat === boat.id && v.status !== 'Rescued')
      if (assignedVictim && boat.status !== 'offline') {
        const pos = positionsRef.current[boat.id]
        const statusColor = boat.status === 'online' ? '#22c55e' : '#f59e0b'
        
        routesRef.current[`${boat.id}-glow`] = L.polyline(
          [[pos.lat, pos.lng], [assignedVictim.location.lat, assignedVictim.location.lng]],
          { color: statusColor, weight: 6, opacity: 0.15, lineCap: 'round' }
        ).addTo(mapRef.current!)

        routesRef.current[boat.id] = L.polyline(
          [[pos.lat, pos.lng], [assignedVictim.location.lat, assignedVictim.location.lng]],
          { color: statusColor, weight: 2, opacity: 0.8, dashArray: '8 5', lineCap: 'round' }
        ).addTo(mapRef.current!)
      }
    })

  }, [boats, victims, selectedBoat, onBoatSelect])

  useEffect(() => {
    if (!mapRef.current) return

    victims.filter(v => v.status !== 'Rescued').forEach(victim => {
      const statusColor = victim.status === 'Critical' ? '#ef4444' : victim.status === 'En Route' ? '#3b82f6' : '#f59e0b'
      const isSelected = selectedVictim === victim.id
      const victimIcon = L.divIcon({
        className: 'custom-div-icon',
        html: `<div style="
          background: ${statusColor};
          width: 20px;
          height: 20px;
          border-radius: 50%;
          box-shadow: 0 0 ${isSelected ? '12px' : '6px'} ${statusColor}90;
          border: ${isSelected ? '3px' : '2px'} solid #ffffff;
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

      if (markersRef.current[`victim-${victim.id}`]) {
        markersRef.current[`victim-${victim.id}`].setIcon(victimIcon)
      } else {
        markersRef.current[`victim-${victim.id}`] = L.marker([victim.location.lat, victim.location.lng], { icon: victimIcon })
          .addTo(mapRef.current!)
          .on('click', () => onVictimSelect(victim.id))
      }
    })
  }, [victims, selectedVictim, onVictimSelect])

  useEffect(() => {
    if (!mapRef.current) return

    const SPEED = 0.0000001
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

        if (dist > 0.005) {
          pos.lat = boat.location.lat
          pos.lng = boat.location.lng
        } else if (dist > 0.0002) {
          const ratio = SPEED / dist
          pos.lat += dLat * ratio
          pos.lng += dLng * ratio
        }

        if (markersRef.current[boat.id]) markersRef.current[boat.id].setLatLng([pos.lat, pos.lng])
        if (markersRef.current[`label-${boat.id}`]) markersRef.current[`label-${boat.id}`].setLatLng([pos.lat, pos.lng])
        
        if (routesRef.current[boat.id]) routesRef.current[boat.id].setLatLngs([[pos.lat, pos.lng], [targetLat, targetLng]])
        if (routesRef.current[`${boat.id}-glow`]) routesRef.current[`${boat.id}-glow`].setLatLngs([[pos.lat, pos.lng], [targetLat, targetLng]])
      })

      animFrameRef.current = requestAnimationFrame(animate)
    }

    if (animFrameRef.current) cancelAnimationFrame(animFrameRef.current)
    animFrameRef.current = requestAnimationFrame(animate)

    return () => {
      if (animFrameRef.current) cancelAnimationFrame(animFrameRef.current)
    }
  }, [boats, victims])

  // Pan to selected boat
  useEffect(() => {
    if (!mapRef.current || !selectedBoat) return
    const boat = boats.find(r => r.id === selectedBoat)
    if (boat) {
      mapRef.current.panTo([boat.location.lat, boat.location.lng], { animate: true })
    }
  }, [selectedBoat, boats])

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
        .leaflet-control-zoom a {
          background: rgba(17, 24, 39, 0.95) !important;
          color: #e5e7eb !important;
          border-color: rgba(255, 255, 255, 0.15) !important;
        }
        .leaflet-control-zoom a:hover {
          background: rgba(59, 130, 246, 0.2) !important;
        }
        .leaflet-pane,
        .leaflet-top,
        .leaflet-bottom,
        .leaflet-control,
        .leaflet-map-pane { z-index: 400 !important; }
        [data-radix-dialog-overlay] { z-index: 9998 !important; }
        [data-radix-dialog-content] { z-index: 9999 !important; }
      `}</style>
      <div ref={mapContainerRef} className="h-full w-full rounded-xl" />
    </>
  )
}
