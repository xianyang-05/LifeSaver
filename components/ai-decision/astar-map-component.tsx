'use client'

import { useEffect, useRef, useState } from 'react'
import L from 'leaflet'
import 'leaflet/dist/leaflet.css'

export default function AStarMapComponent() {
  const mapRef = useRef<L.Map | null>(null)
  const mapContainerRef = useRef<HTMLDivElement>(null)
  const [pathCost, setPathCost] = useState(847.2)

  const center: [number, number] = [5.4141, 100.3288]
  const startPoint: [number, number] = [5.4060, 100.3200]
  const endPoint: [number, number] = [5.4220, 100.3380]

  // A* path waypoints - spread across a wider area
  const pathPoints: [number, number][] = [
    startPoint,
    [5.4090, 100.3240],
    [5.4120, 100.3280],
    [5.4150, 100.3310],
    [5.4185, 100.3350],
    endPoint
  ]

  // Explored nodes (nodes A* evaluated but didn't choose) - spread widely
  const exploredNodes: [number, number][] = [
    [5.4075, 100.3245],
    [5.4095, 100.3215],
    [5.4110, 100.3260],
    [5.4130, 100.3300],
    [5.4155, 100.3335],
    [5.4100, 100.3275],
    [5.4170, 100.3320],
    [5.4165, 100.3370],
    [5.4085, 100.3255],
    [5.4145, 100.3295],
  ]

  useEffect(() => {
    if (!mapContainerRef.current || mapRef.current) return

    mapRef.current = L.map(mapContainerRef.current, {
      center,
      zoom: 14,
      zoomControl: false,
      attributionControl: false,
      dragging: false,
      scrollWheelZoom: false,
      doubleClickZoom: false
    })

    L.tileLayer('https://{s}.basemaps.cartocdn.com/dark_all/{z}/{x}/{y}{r}.png', {
      maxZoom: 19,
      subdomains: 'abcd'
    }).addTo(mapRef.current)

    // Add grid overlay effect
    const gridLayer = L.layerGroup().addTo(mapRef.current)

    // Add explored nodes (lighter blue)
    exploredNodes.forEach(node => {
      L.circleMarker(node, {
        radius: 6,
        fillColor: '#3b82f6',
        fillOpacity: 0.3,
        color: '#3b82f6',
        weight: 1,
        opacity: 0.5
      }).addTo(gridLayer)
    })

    // Add optimal path
    const pathLine = L.polyline(pathPoints, {
      color: '#22c55e',
      weight: 4,
      opacity: 1,
      dashArray: '10, 5',
      lineCap: 'round',
      lineJoin: 'round'
    }).addTo(mapRef.current)

    // Add glow effect for path
    L.polyline(pathPoints, {
      color: '#22c55e',
      weight: 12,
      opacity: 0.3,
      lineCap: 'round',
      lineJoin: 'round'
    }).addTo(mapRef.current)

    // Add path nodes
    pathPoints.forEach((point, index) => {
      if (index !== 0 && index !== pathPoints.length - 1) {
        L.circleMarker(point, {
          radius: 5,
          fillColor: '#22c55e',
          fillOpacity: 1,
          color: '#ffffff',
          weight: 2
        }).addTo(mapRef.current!)
      }
    })

    // Start marker
    const startIcon = L.divIcon({
      className: 'custom-div-icon',
      html: `
        <div style="
          width: 28px;
          height: 28px;
          background: #3b82f6;
          border-radius: 50%;
          border: 3px solid #ffffff;
          box-shadow: 0 0 15px rgba(59, 130, 246, 0.8);
          display: flex;
          align-items: center;
          justify-content: center;
        ">
          <svg xmlns="http://www.w3.org/2000/svg" width="14" height="14" viewBox="0 0 24 24" fill="white">
            <circle cx="12" cy="8" r="4"/>
            <rect x="8" y="14" width="8" height="6" rx="1"/>
          </svg>
        </div>
      `,
      iconSize: [28, 28],
      iconAnchor: [14, 14]
    })
    L.marker(startPoint, { icon: startIcon }).addTo(mapRef.current)

    // End marker (victim)
    const endIcon = L.divIcon({
      className: 'custom-div-icon',
      html: `
        <div style="
          width: 24px;
          height: 24px;
          background: #ef4444;
          border-radius: 50%;
          border: 3px solid #ffffff;
          box-shadow: 0 0 15px rgba(239, 68, 68, 0.8);
          animation: victimPulse 1s ease-in-out infinite;
        "></div>
      `,
      iconSize: [24, 24],
      iconAnchor: [12, 12]
    })
    L.marker(endPoint, { icon: endIcon }).addTo(mapRef.current)

    // Setup resize observer for map
    const resizeObserver = new ResizeObserver(() => {
      if (mapRef.current) {
        mapRef.current.invalidateSize()
      }
    })
    if (mapContainerRef.current) {
      resizeObserver.observe(mapContainerRef.current)
    }

    // Animate path cost
    const interval = setInterval(() => {
      setPathCost(prev => +(prev + (Math.random() - 0.5) * 2).toFixed(1))
    }, 3000)

    return () => {
      clearInterval(interval)
      resizeObserver.disconnect()
      if (mapRef.current) {
        mapRef.current.remove()
        mapRef.current = null
      }
    }
  }, [])

  return (
    <>
      <style jsx global>{`
        @keyframes victimPulse {
          0%, 100% { transform: scale(1); }
          50% { transform: scale(1.15); }
        }
        @keyframes pathReveal {
          0% { stroke-dashoffset: 400; }
          80% { stroke-dashoffset: 0; }
          100% { stroke-dashoffset: 0; }
        }
        @keyframes nodeAppear {
          0% { opacity: 0; transform: scale(0); }
          60% { opacity: 1; transform: scale(1.2); }
          100% { opacity: 1; transform: scale(1); }
        }
      `}</style>
      <div ref={mapContainerRef} className="h-full w-full" />

      {/* Path reveal animation overlay */}
      <div className="absolute inset-0 pointer-events-none" style={{ zIndex: 600 }}>
        <svg width="100%" height="100%" viewBox="0 0 100 100">
          <path
            d="M 20,75 Q 30,60 40,48 Q 55,35 68,22"
            fill="none"
            stroke="#22c55e"
            strokeWidth="1.5"
            strokeDasharray="400"
            strokeDashoffset="400"
            strokeLinecap="round"
            style={{ animation: 'pathReveal 3s ease-in-out infinite' }}
          />
          <circle cx="20" cy="75" r="3" fill="#3b82f6" style={{ animation: 'nodeAppear 0.5s ease-out forwards' }} />
          <circle cx="68" cy="22" r="3" fill="#ef4444" style={{ animation: 'nodeAppear 0.5s ease-out 2.8s forwards', opacity: 0 }} />
        </svg>
      </div>

      <div className="absolute bottom-2 left-2 text-xs font-mono text-success bg-background/80 px-2 py-1 rounded">
        Cost: {pathCost}
      </div>
      <div className="absolute top-2 left-2 flex items-center gap-3 bg-background/80 px-2 py-1 rounded text-xs font-mono">
        <span className="flex items-center gap-1">
          <span className="w-3 h-3 bg-primary rounded-full"></span> Start
        </span>
        <span className="flex items-center gap-1">
          <span className="w-3 h-3 bg-danger rounded-full"></span> Goal
        </span>
        <span className="flex items-center gap-1">
          <span className="w-3 h-3 bg-success/70 rounded-full"></span> Explored
        </span>
      </div>
    </>
  )
}

