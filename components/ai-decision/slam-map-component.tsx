'use client'

import { useEffect, useRef, useState } from 'react'
import L from 'leaflet'
import 'leaflet/dist/leaflet.css'

export default function SlamMapComponent() {
  const mapRef = useRef<L.Map | null>(null)
  const mapContainerRef = useRef<HTMLDivElement>(null)
  const [pointCount, setPointCount] = useState(12847)

  const center: [number, number] = [14.5995, 120.9842]

  useEffect(() => {
    if (!mapContainerRef.current || mapRef.current) return

    mapRef.current = L.map(mapContainerRef.current, {
      center,
      zoom: 17,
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

    // Add SLAM point cloud overlay
    const pointCloudSvg = document.createElementNS('http://www.w3.org/2000/svg', 'svg')
    pointCloudSvg.setAttribute('viewBox', '0 0 100 100')
    pointCloudSvg.style.cssText = 'position:absolute;top:0;left:0;width:100%;height:100%;pointer-events:none;z-index:500;'

    // Generate random point cloud effect
    for (let i = 0; i < 80; i++) {
      const circle = document.createElementNS('http://www.w3.org/2000/svg', 'circle')
      circle.setAttribute('cx', `${Math.random() * 100}`)
      circle.setAttribute('cy', `${Math.random() * 100}`)
      circle.setAttribute('r', `${Math.random() * 1.5 + 0.5}`)
      circle.setAttribute('fill', '#3b82f6')
      circle.setAttribute('opacity', `${Math.random() * 0.6 + 0.2}`)
      pointCloudSvg.appendChild(circle)
    }

    // Add LiDAR scan lines
    for (let i = 0; i < 12; i++) {
      const angle = (i * 30) * Math.PI / 180
      const line = document.createElementNS('http://www.w3.org/2000/svg', 'line')
      line.setAttribute('x1', '50')
      line.setAttribute('y1', '50')
      line.setAttribute('x2', `${50 + Math.cos(angle) * 40}`)
      line.setAttribute('y2', `${50 + Math.sin(angle) * 40}`)
      line.setAttribute('stroke', '#22c55e')
      line.setAttribute('stroke-width', '0.3')
      line.setAttribute('opacity', '0.4')
      pointCloudSvg.appendChild(line)
    }

    // Robot position marker
    const robotMarker = L.divIcon({
      className: 'custom-div-icon',
      html: `
        <div style="position:relative;">
          <div style="
            width: 24px;
            height: 24px;
            background: #22c55e;
            border-radius: 50%;
            border: 3px solid #ffffff;
            box-shadow: 0 0 20px rgba(34, 197, 94, 0.8);
            animation: robotPulse 2s ease-in-out infinite;
          "></div>
          <div style="
            position: absolute;
            top: -4px;
            left: -4px;
            width: 32px;
            height: 32px;
            border: 2px solid rgba(34, 197, 94, 0.4);
            border-radius: 50%;
            animation: scanRing 1.5s ease-out infinite;
          "></div>
        </div>
      `,
      iconSize: [32, 32],
      iconAnchor: [16, 16]
    })

    L.marker(center, { icon: robotMarker }).addTo(mapRef.current)

    // Add the SVG overlay
    const container = mapRef.current.getContainer()
    container.appendChild(pointCloudSvg)

    // Simulate updating point count
    const interval = setInterval(() => {
      setPointCount(prev => prev + Math.floor(Math.random() * 20))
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
        @keyframes robotPulse {
          0%, 100% { transform: scale(1); }
          50% { transform: scale(1.1); }
        }
        @keyframes scanRing {
          0% { transform: scale(0.8); opacity: 1; }
          100% { transform: scale(2); opacity: 0; }
        }
      `}</style>
      <div ref={mapContainerRef} className="h-full w-full" />
      <div className="absolute bottom-2 left-2 text-xs font-mono text-primary bg-background/80 px-2 py-1 rounded">
        Points: {pointCount.toLocaleString()}
      </div>
      <div className="absolute top-2 right-2 text-xs font-mono text-success bg-background/80 px-2 py-1 rounded flex items-center gap-1">
        <span className="w-2 h-2 bg-success rounded-full animate-pulse"></span>
        LIVE
      </div>
    </>
  )
}
