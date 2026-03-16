'use client'

import { useEffect, useRef, useState } from 'react'
import L from 'leaflet'
import 'leaflet/dist/leaflet.css'

export default function DwaMapComponent() {
  const mapRef = useRef<L.Map | null>(null)
  const mapContainerRef = useRef<HTMLDivElement>(null)
  const [velocity, setVelocity] = useState({ v: 1.8, omega: 0.3 })

  const center: [number, number] = [14.5995, 120.9842]

  // Obstacle positions
  const obstacles: [number, number][] = [
    [14.6000, 120.9835],
    [14.5988, 120.9850],
    [14.6002, 120.9855],
  ]

  // Velocity trajectory candidates (DWA samples)
  const trajectories = [
    { angle: -30, score: 0.4, color: '#ef4444' },
    { angle: -15, score: 0.6, color: '#f59e0b' },
    { angle: 0, score: 0.75, color: '#f59e0b' },
    { angle: 15, score: 0.95, color: '#22c55e' }, // Best trajectory
    { angle: 30, score: 0.5, color: '#f59e0b' },
    { angle: 45, score: 0.3, color: '#ef4444' },
  ]

  useEffect(() => {
    if (!mapContainerRef.current || mapRef.current) return

    mapRef.current = L.map(mapContainerRef.current, {
      center,
      zoom: 18,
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

    // Add obstacles with danger zones
    obstacles.forEach(obs => {
      // Danger zone
      L.circle(obs, {
        radius: 8,
        fillColor: '#ef4444',
        fillOpacity: 0.2,
        color: '#ef4444',
        weight: 1,
        opacity: 0.5
      }).addTo(mapRef.current!)

      // Obstacle center
      L.circleMarker(obs, {
        radius: 6,
        fillColor: '#ef4444',
        fillOpacity: 0.8,
        color: '#ffffff',
        weight: 2
      }).addTo(mapRef.current!)
    })

    // Add velocity fan trajectories
    const svgOverlay = document.createElementNS('http://www.w3.org/2000/svg', 'svg')
    svgOverlay.setAttribute('viewBox', '0 0 100 100')
    svgOverlay.style.cssText = 'position:absolute;top:0;left:0;width:100%;height:100%;pointer-events:none;z-index:600;'

    trajectories.forEach(traj => {
      const angleRad = (traj.angle - 90) * Math.PI / 180
      const length = 30 * traj.score

      // Create arc/trajectory line
      const path = document.createElementNS('http://www.w3.org/2000/svg', 'line')
      path.setAttribute('x1', '50')
      path.setAttribute('y1', '50')
      path.setAttribute('x2', `${50 + Math.cos(angleRad) * length}`)
      path.setAttribute('y2', `${50 + Math.sin(angleRad) * length}`)
      path.setAttribute('stroke', traj.color)
      path.setAttribute('stroke-width', traj.score === 0.95 ? '3' : '1.5')
      path.setAttribute('opacity', traj.score === 0.95 ? '1' : '0.6')
      path.setAttribute('stroke-linecap', 'round')

      if (traj.score === 0.95) {
        path.setAttribute('stroke-dasharray', '4,2')
      }

      svgOverlay.appendChild(path)

      // Add endpoint marker
      const endCircle = document.createElementNS('http://www.w3.org/2000/svg', 'circle')
      endCircle.setAttribute('cx', `${50 + Math.cos(angleRad) * length}`)
      endCircle.setAttribute('cy', `${50 + Math.sin(angleRad) * length}`)
      endCircle.setAttribute('r', traj.score === 0.95 ? '3' : '2')
      endCircle.setAttribute('fill', traj.color)
      svgOverlay.appendChild(endCircle)
    })

    // Robot marker
    const robotIcon = L.divIcon({
      className: 'custom-div-icon',
      html: `
        <div style="position:relative;">
          <div style="
            width: 32px;
            height: 32px;
            background: #3b82f6;
            border-radius: 50%;
            border: 3px solid #ffffff;
            box-shadow: 0 0 20px rgba(59, 130, 246, 0.8);
            display: flex;
            align-items: center;
            justify-content: center;
          ">
            <svg xmlns="http://www.w3.org/2000/svg" width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="white" stroke-width="2.5" stroke-linecap="round" stroke-linejoin="round">
              <polygon points="12 2 19 21 12 17 5 21 12 2"/>
            </svg>
          </div>
          <div style="
            position: absolute;
            top: -4px;
            left: -4px;
            width: 40px;
            height: 40px;
            border: 2px dashed rgba(59, 130, 246, 0.5);
            border-radius: 50%;
            animation: dwaRotate 4s linear infinite;
          "></div>
        </div>
      `,
      iconSize: [40, 40],
      iconAnchor: [20, 20]
    })

    L.marker(center, { icon: robotIcon }).addTo(mapRef.current)

    // Add SVG overlay
    const container = mapRef.current.getContainer()
    container.appendChild(svgOverlay)

    // Simulate velocity updates
    const interval = setInterval(() => {
      setVelocity({
        v: +(1.5 + Math.random() * 0.6).toFixed(1),
        omega: +(0.2 + Math.random() * 0.2).toFixed(2)
      })
    }, 2000)

    return () => {
      clearInterval(interval)
      if (mapRef.current) {
        mapRef.current.remove()
        mapRef.current = null
      }
    }
  }, [])

  return (
    <>
      <style jsx global>{`
        @keyframes dwaRotate {
          from { transform: rotate(0deg); }
          to { transform: rotate(360deg); }
        }
      `}</style>
      <div ref={mapContainerRef} className="h-full w-full" />
      <div className="absolute bottom-2 left-2 text-xs font-mono text-primary bg-background/80 px-2 py-1 rounded">
        v: {velocity.v} m/s | w: {velocity.omega} rad/s
      </div>
      <div className="absolute top-2 right-2 flex items-center gap-2 bg-background/80 px-2 py-1 rounded text-xs font-mono">
        <span className="flex items-center gap-1">
          <span className="w-2 h-2 bg-success rounded-full"></span> Best
        </span>
        <span className="flex items-center gap-1">
          <span className="w-2 h-2 bg-danger rounded-full"></span> Blocked
        </span>
      </div>
    </>
  )
}
