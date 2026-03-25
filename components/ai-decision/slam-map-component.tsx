'use client'

import { useEffect, useRef, useState, useMemo } from 'react'
import L from 'leaflet'
import 'leaflet/dist/leaflet.css'

export default function SlamMapComponent() {
  const mapRef = useRef<L.Map | null>(null)
  const mapContainerRef = useRef<HTMLDivElement>(null)
  const [pointCount, setPointCount] = useState(12847)

  // Generate random point cloud effect statically
  const pointCloudData = useMemo(() => {
    const circles = Array.from({ length: 80 }).map((_, i) => ({
      key: i,
      cx: Math.random() * 100,
      cy: Math.random() * 100,
      r: Math.random() * 1.5 + 0.5,
      opacity: Math.random() * 0.6 + 0.2
    }))
    const lines = Array.from({ length: 12 }).map((_, i) => {
      const angle = (i * 30) * Math.PI / 180
      return {
        key: i,
        x2: 50 + Math.cos(angle) * 40,
        y2: 50 + Math.sin(angle) * 40
      }
    })
    return { circles, lines }
  }, [])

  const center: [number, number] = [5.4141, 100.3288]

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

    L.tileLayer('https://{s}.basemaps.cartocdn.com/dark_all/{z}/{x}/{y}{r}.png', {
      maxZoom: 19,
      subdomains: 'abcd'
    }).addTo(mapRef.current)



    // Boat position marker
    const boatMarker = L.divIcon({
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
            animation: boatPulse 2s ease-in-out infinite;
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

    L.marker(center, { icon: boatMarker }).addTo(mapRef.current)

    // Setup resize observer for map
    const resizeObserver = new ResizeObserver(() => {
      if (mapRef.current) {
        mapRef.current.invalidateSize()
      }
    })
    if (mapContainerRef.current) {
      resizeObserver.observe(mapContainerRef.current)
    }

    // Simulate updating point count
    const interval = setInterval(() => {
      setPointCount(prev => prev + Math.floor(Math.random() * 20))
    }, 2000)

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
        @keyframes boatPulse {
          0%, 100% { transform: scale(1); }
          50% { transform: scale(1.1); }
        }
        @keyframes scanRing {
          0% { transform: scale(0.8); opacity: 1; }
          100% { transform: scale(2); opacity: 0; }
        }
        @keyframes lidarSweep {
          from { transform: rotate(0deg); }
          to { transform: rotate(360deg); }
        }
        @keyframes pointFade {
          0%, 100% { opacity: 0.2; }
          50% { opacity: 0.9; }
        }
      `}</style>
      <div ref={mapContainerRef} className="h-full w-full" />
      
      {/* Declarative SVG overlay instead of appending to Leaflet */}
      <div className="absolute inset-0 pointer-events-none" style={{ zIndex: 500 }}>
        <svg width="100%" height="100%" viewBox="0 0 100 100">
          {pointCloudData.circles.map(c => (
            <circle key={`c-${c.key}`} cx={c.cx} cy={c.cy} r={c.r} fill="#3b82f6" opacity={c.opacity} />
          ))}
          {pointCloudData.lines.map(l => (
            <line key={`l-${l.key}`} x1="50" y1="50" x2={l.x2} y2={l.y2} stroke="#22c55e" strokeWidth="0.3" opacity="0.4" />
          ))}
        </svg>
      </div>

      {/* Spinning LiDAR sweep overlay */}
      <div className="absolute inset-0 pointer-events-none flex items-center justify-center" style={{ zIndex: 600 }}>
        <div style={{
          width: '80px', height: '80px',
          border: '2px solid rgba(34,197,94,0.6)',
          borderTopColor: 'rgba(34,197,94,0.05)',
          borderRadius: '50%',
          animation: 'lidarSweep 2s linear infinite'
        }} />
        <div style={{
          position: 'absolute',
          width: '120px', height: '120px',
          border: '1px solid rgba(34,197,94,0.25)',
          borderTopColor: 'rgba(34,197,94,0.02)',
          borderRadius: '50%',
          animation: 'lidarSweep 3s linear infinite'
        }} />
      </div>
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
