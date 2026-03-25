'use client'

import { useEffect, useRef } from 'react'
import L from 'leaflet'
import 'leaflet/dist/leaflet.css'

interface FloodMapComponentProps {
  area: 'George Town' | 'Bayan Lepas' | 'Butterworth'
}

export default function FloodMapComponent({ area }: FloodMapComponentProps) {
  const mapRef = useRef<L.Map | null>(null)
  const mapContainerRef = useRef<HTMLDivElement>(null)

  useEffect(() => {
    if (!mapContainerRef.current) return

    let center: [number, number]
    let hazardZones: any[] = []

    if (area === 'George Town') {
      center = [5.4141, 100.3288]
      hazardZones = [
        { loc: [5.4150, 100.3270], radius: 400, color: '#ef4444', label: 'Zone A - Critical' },
        { loc: [5.4130, 100.3310], radius: 300, color: '#f59e0b', label: 'Zone B - High' },
      ]
    } else if (area === 'Bayan Lepas') {
      center = [5.2954, 100.2858]
      hazardZones = [
        { loc: [5.2964, 100.2868], radius: 600, color: '#ef4444', label: 'Zone A - Critical' },
        { loc: [5.2940, 100.2820], radius: 450, color: '#eab308', label: 'Zone C - Moderate' },
      ]
    } else {
      center = [5.3995, 100.3667]
      hazardZones = [
        { loc: [5.3985, 100.3650], radius: 500, color: '#f59e0b', label: 'Zone B - High' },
        { loc: [5.4020, 100.3680], radius: 350, color: '#22c55e', label: 'Zone D - Low' },
      ]
    }

    if (!mapRef.current) {
      mapRef.current = L.map(mapContainerRef.current, {
        center,
        zoom: 14,
        zoomControl: true,
        attributionControl: false
      })

      L.tileLayer('https://{s}.basemaps.cartocdn.com/dark_all/{z}/{x}/{y}{r}.png', {
        maxZoom: 19,
        subdomains: 'abcd'
      }).addTo(mapRef.current)
    } else {
      mapRef.current.setView(center, 14)
      // clear existing layers (excluding tile layer)
      mapRef.current.eachLayer((layer) => {
        if (!!(layer as any)._url === false) {
          mapRef.current?.removeLayer(layer)
        }
      })
    }

    hazardZones.forEach(zone => {
      L.circle(zone.loc, {
        color: zone.color,
        fillColor: zone.color,
        fillOpacity: 0.25,
        radius: zone.radius,
        weight: 2
      }).addTo(mapRef.current!).bindPopup(`<b>${zone.label}</b>`)
    })

    return () => {
      // Map cleanup happens when unmounting completely
    }
  }, [area])

  return <div ref={mapContainerRef} className="h-full w-full rounded-xl" />
}
