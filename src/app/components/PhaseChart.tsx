// components/PhaseChart.tsx
'use client'

import { useEffect, useRef, useState } from 'react'

interface PhaseChartProps {
  data: {
    frequencies: number[]
    wooferPhase: number[]
    tweeterPhase: number[]
    sumPhase: number[]
    groupDelay: number[]
  }
}

export default function PhaseChart({ data }: PhaseChartProps) {
  const canvasRef = useRef<HTMLCanvasElement>(null)
  const [mouseX, setMouseX] = useState<number | null>(null)
  const [hoveredValues, setHoveredValues] = useState<any>(null)
  const [showGroupDelay, setShowGroupDelay] = useState(false)
  const [visibleCurves, setVisibleCurves] = useState({
    woofer: true,
    tweeter: true,
    sum: true
  })

  useEffect(() => {
    drawChart()
  }, [data, mouseX, showGroupDelay, visibleCurves])

  const drawChart = () => {
    if (!canvasRef.current || !data) return

    const canvas = canvasRef.current
    const ctx = canvas.getContext('2d')
    if (!ctx) return

    const container = canvas.parentElement
    if (!container) return
    
    const rect = container.getBoundingClientRect()
    const width = rect.width - 16
    const height = 256

    canvas.width = width * window.devicePixelRatio
    canvas.height = height * window.devicePixelRatio
    canvas.style.width = `${width}px`
    canvas.style.height = `${height}px`
    ctx.scale(window.devicePixelRatio, window.devicePixelRatio)

    // Clear canvas
    ctx.fillStyle = '#1f2937'
    ctx.fillRect(0, 0, width, height)

    // Draw grid
    ctx.strokeStyle = '#374151'
    ctx.lineWidth = 1

    // Frequency grid
    const freqLines = [20, 100, 1000, 10000]
    freqLines.forEach(freq => {
      const x = freqToX(freq, width)
      ctx.beginPath()
      ctx.moveTo(x, 0)
      ctx.lineTo(x, height)
      ctx.stroke()
    })

    // Phase grid
    const phaseHeight = showGroupDelay ? height * 0.6 : height
    const phaseLines = [-180, -90, 0, 90, 180]
    phaseLines.forEach(phase => {
      const y = phaseToY(phase, phaseHeight)
      ctx.beginPath()
      ctx.moveTo(0, y)
      ctx.lineTo(width, y)
      ctx.stroke()
    })

    // Group delay grid
    if (showGroupDelay) {
      ctx.strokeStyle = '#4b5563'
      const delayLines = [0, 1, 2, 5]
      delayLines.forEach(delay => {
        const y = delayToY(delay, height, phaseHeight)
        ctx.beginPath()
        ctx.moveTo(0, y)
        ctx.lineTo(width, y)
        ctx.stroke()
      })
    }

    // Labels
    ctx.fillStyle = '#9ca3af'
    ctx.font = '11px sans-serif'
    ctx.textAlign = 'center'
    freqLines.forEach(freq => {
      const x = freqToX(freq, width)
      const label = freq >= 1000 ? `${freq / 1000}k` : freq.toString()
      ctx.fillText(label, x, height - 5)
    })

    // Phase labels
    ctx.textAlign = 'right'
    phaseLines.forEach(phase => {
      const y = phaseToY(phase, phaseHeight)
      ctx.fillText(`${phase}°`, 35, y + 4)
    })

    // Group delay labels
    if (showGroupDelay) {
      ctx.textAlign = 'left'
      const delayLines = [0, 2, 5]
      delayLines.forEach(delay => {
        const y = delayToY(delay, height, phaseHeight)
        ctx.fillText(`${delay}ms`, width - 30, y + 4)
      })
    }

    // Draw phase curves
    ctx.lineWidth = 2

    if (visibleCurves.woofer) {
      ctx.strokeStyle = '#3b82f6'
      drawSmoothCurve(ctx, data.frequencies, data.wooferPhase, width, phaseHeight, phaseToY)
    }

    if (visibleCurves.tweeter) {
      ctx.strokeStyle = '#10b981'
      drawSmoothCurve(ctx, data.frequencies, data.tweeterPhase, width, phaseHeight, phaseToY)
    }

    if (visibleCurves.sum) {
      ctx.strokeStyle = '#f59e0b'
      ctx.lineWidth = 3
      drawSmoothCurve(ctx, data.frequencies, data.sumPhase, width, phaseHeight, phaseToY)
    }

    // Draw group delay
    if (showGroupDelay) {
      ctx.strokeStyle = '#8b5cf6'
      ctx.lineWidth = 2
      drawSmoothCurve(ctx, data.frequencies, data.groupDelay, width, height, (val, h) => delayToY(val, height, phaseHeight))
    }

    // Hover line
    if (mouseX !== null) {
      ctx.strokeStyle = '#e5e7eb'
      ctx.lineWidth = 1
      ctx.setLineDash([5, 5])
      ctx.beginPath()
      ctx.moveTo(mouseX, 0)
      ctx.lineTo(mouseX, height)
      ctx.stroke()
      ctx.setLineDash([])

      const freq = xToFreq(mouseX, width)
      const index = findClosestIndex(data.frequencies, freq)
      
      if (index !== -1) {
        setHoveredValues({
          frequency: data.frequencies[index],
          wooferPhase: data.wooferPhase[index],
          tweeterPhase: data.tweeterPhase[index],
          sumPhase: data.sumPhase[index],
          groupDelay: data.groupDelay[index]
        })
      }
    }
  }

  const freqToX = (freq: number, width: number): number => {
    const minFreq = Math.log10(20)
    const maxFreq = Math.log10(20000)
    return ((Math.log10(freq) - minFreq) / (maxFreq - minFreq)) * width
  }

  const xToFreq = (x: number, width: number): number => {
    const minFreq = Math.log10(20)
    const maxFreq = Math.log10(20000)
    const logFreq = (x / width) * (maxFreq - minFreq) + minFreq
    return Math.pow(10, logFreq)
  }

  const phaseToY = (phase: number, height: number): number => {
    return height * (1 - (phase + 180) / 360)
  }

  const delayToY = (delay: number, totalHeight: number, phaseHeight: number): number => {
    const delayAreaHeight = totalHeight - phaseHeight
    const maxDelay = 10 // ms
    return phaseHeight + (1 - delay / maxDelay) * delayAreaHeight
  }

  const drawSmoothCurve = (ctx: CanvasRenderingContext2D, frequencies: number[], values: number[], width: number, height: number, yFunc: (val: number, h: number) => number) => {
    if (frequencies.length < 2) return

    ctx.beginPath()
    let x = freqToX(frequencies[0], width)
    let y = yFunc(values[0], height)
    ctx.moveTo(x, y)

    for (let i = 1; i < frequencies.length - 1; i++) {
      const x1 = freqToX(frequencies[i], width)
      const y1 = yFunc(values[i], height)
      const x2 = freqToX(frequencies[i + 1], width)
      
      const cpx = (x + x2) / 2
      const cpy = y1
      
      ctx.quadraticCurveTo(cpx, cpy, x1, y1)
      
      x = x1
      y = y1
    }
    
    const lastX = freqToX(frequencies[frequencies.length - 1], width)
    const lastY = yFunc(values[values.length - 1], height)
    ctx.lineTo(lastX, lastY)
    
    ctx.stroke()
  }

  const findClosestIndex = (frequencies: number[], targetFreq: number): number => {
    let minDiff = Infinity
    let closestIndex = -1
    
    frequencies.forEach((freq, index) => {
      const diff = Math.abs(Math.log10(freq) - Math.log10(targetFreq))
      if (diff < minDiff) {
        minDiff = diff
        closestIndex = index
      }
    })
    
    return closestIndex
  }

  const handleMouseMove = (e: React.MouseEvent<HTMLCanvasElement>) => {
    const rect = canvasRef.current?.getBoundingClientRect()
    if (!rect) return
    setMouseX(e.clientX - rect.left)
  }

  const handleMouseLeave = () => {
    setMouseX(null)
    setHoveredValues(null)
  }

  return (
    <div className="relative">
      <div className="bg-gray-800 rounded-lg p-2">
        <canvas
          ref={canvasRef}
          onMouseMove={handleMouseMove}
          onMouseLeave={handleMouseLeave}
          className="cursor-crosshair"
        />
        <div className="mt-2 text-xs text-gray-400 text-center">
          Frequency (Hz)
        </div>
      </div>

      {/* Hover tooltip */}
      {hoveredValues && mouseX !== null && (
        <div 
          className="absolute bg-gray-900 border border-gray-700 rounded p-2 text-xs pointer-events-none z-10"
          style={{
            left: mouseX + 10,
            top: -10,
            transform: mouseX > 200 ? 'translateX(-100%)' : 'none'
          }}
        >
          <div className="font-semibold mb-1">
            {hoveredValues.frequency >= 1000 
              ? `${(hoveredValues.frequency / 1000).toFixed(1)}kHz`
              : `${hoveredValues.frequency.toFixed(0)}Hz`
            }
          </div>
          {visibleCurves.woofer && (
            <div className="text-blue-400">Woofer: {hoveredValues.wooferPhase.toFixed(1)}°</div>
          )}
          {visibleCurves.tweeter && (
            <div className="text-green-400">Tweeter: {hoveredValues.tweeterPhase.toFixed(1)}°</div>
          )}
          {visibleCurves.sum && (
            <div className="text-amber-400">Sum: {hoveredValues.sumPhase.toFixed(1)}°</div>
          )}
          {showGroupDelay && (
            <div className="text-purple-400">Delay: {hoveredValues.groupDelay.toFixed(2)}ms</div>
          )}
        </div>
      )}

      {/* Controls */}
      <div className="mt-3 flex items-center justify-center gap-3">
        <button
          onClick={() => setVisibleCurves(prev => ({ ...prev, woofer: !prev.woofer }))}
          className={`flex items-center gap-2 px-2 py-1 rounded transition-opacity ${
            visibleCurves.woofer ? 'opacity-100' : 'opacity-40'
          }`}
        >
          <span className="w-3 h-3 bg-blue-500 rounded-full"></span>
          <span className="text-xs">Woofer</span>
        </button>
        <button
          onClick={() => setVisibleCurves(prev => ({ ...prev, tweeter: !prev.tweeter }))}
          className={`flex items-center gap-2 px-2 py-1 rounded transition-opacity ${
            visibleCurves.tweeter ? 'opacity-100' : 'opacity-40'
          }`}
        >
          <span className="w-3 h-3 bg-green-500 rounded-full"></span>
          <span className="text-xs">Tweeter</span>
        </button>
        <button
          onClick={() => setVisibleCurves(prev => ({ ...prev, sum: !prev.sum }))}
          className={`flex items-center gap-2 px-2 py-1 rounded transition-opacity ${
            visibleCurves.sum ? 'opacity-100' : 'opacity-40'
          }`}
        >
          <span className="w-3 h-3 bg-amber-500 rounded-full"></span>
          <span className="text-xs">Sum</span>
        </button>
        <button
          onClick={() => setShowGroupDelay(!showGroupDelay)}
          className={`flex items-center gap-2 px-2 py-1 rounded transition-opacity ${
            showGroupDelay ? 'opacity-100' : 'opacity-40'
          }`}
        >
          <span className="w-3 h-3 bg-purple-500 rounded-full"></span>
          <span className="text-xs">Group Delay</span>
        </button>
      </div>
    </div>
  )
}