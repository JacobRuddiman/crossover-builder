// components/FrequencyResponseChart.tsx
'use client'

import { useEffect, useRef, useState } from 'react'

interface FrequencyResponseChartProps {
  data: {
    frequencies: number[]
    wooferResponse: number[]
    tweeterResponse: number[]
    sumResponse: number[]
  }
}

export default function FrequencyResponseChart({ data }: FrequencyResponseChartProps) {
  const canvasRef = useRef<HTMLCanvasElement>(null)
  const [mouseX, setMouseX] = useState<number | null>(null)
  const [hoveredValues, setHoveredValues] = useState<{
    frequency: number
    woofer: number
    tweeter: number
    sum: number
  } | null>(null)
  const [visibleCurves, setVisibleCurves] = useState({
    woofer: true,
    tweeter: true,
    sum: true
  })

  useEffect(() => {
    drawChart()
  }, [data, visibleCurves, mouseX])

  const drawChart = () => {
    if (!canvasRef.current || !data) return

    const canvas = canvasRef.current
    const ctx = canvas.getContext('2d')
    if (!ctx) return

    // Get container dimensions
    const container = canvas.parentElement
    if (!container) return
    
    const rect = container.getBoundingClientRect()
    const width = rect.width - 16 // Account for padding
    const height = 256 // Fixed height

    // Set canvas size with device pixel ratio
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
    ctx.setLineDash([])

    // Frequency grid lines (log scale)
    const freqLines = [20, 50, 100, 200, 500, 1000, 2000, 5000, 10000, 20000]
    freqLines.forEach(freq => {
      const x = freqToX(freq, width)
      ctx.beginPath()
      ctx.moveTo(x, 0)
      ctx.lineTo(x, height)
      ctx.stroke()
    })

    // dB grid lines
    const dbLines = [0, -10, -20, -30, -40]
    dbLines.forEach(db => {
      const y = dbToY(db, height)
      ctx.beginPath()
      ctx.moveTo(0, y)
      ctx.lineTo(width, y)
      ctx.stroke()
    })

    // Draw frequency labels
    ctx.fillStyle = '#9ca3af'
    ctx.font = '11px sans-serif'
    ctx.textAlign = 'center'
    freqLines.forEach(freq => {
      const x = freqToX(freq, width)
      const label = freq >= 1000 ? `${freq / 1000}k` : freq.toString()
      ctx.fillText(label, x, height - 5)
    })

    // Draw dB labels
    ctx.textAlign = 'right'
    dbLines.forEach(db => {
      const y = dbToY(db, height)
      ctx.fillText(`${db}dB`, 35, y + 4)
    })

    // Enable antialiasing for smooth curves
    ctx.imageSmoothingEnabled = true
    ctx.imageSmoothingQuality = 'high'

    // Draw response curves with smooth bezier curves
    ctx.lineWidth = 2

    // Woofer response
    if (visibleCurves.woofer) {
      ctx.strokeStyle = '#3b82f6'
      drawSmoothCurve(ctx, data.frequencies, data.wooferResponse, width, height)
    }

    // Tweeter response
    if (visibleCurves.tweeter) {
      ctx.strokeStyle = '#10b981'
      drawSmoothCurve(ctx, data.frequencies, data.tweeterResponse, width, height)
    }

    // Sum response
    if (visibleCurves.sum) {
      ctx.strokeStyle = '#f59e0b'
      ctx.lineWidth = 3
      drawSmoothCurve(ctx, data.frequencies, data.sumResponse, width, height)
    }

    // Draw hover line and values
    if (mouseX !== null && mouseX >= 0 && mouseX <= width) {
      ctx.strokeStyle = '#e5e7eb'
      ctx.lineWidth = 1
      ctx.setLineDash([5, 5])
      ctx.beginPath()
      ctx.moveTo(mouseX, 0)
      ctx.lineTo(mouseX, height)
      ctx.stroke()
      ctx.setLineDash([])

      // Calculate frequency at mouse position
      const freq = xToFreq(mouseX, width)
      const index = findClosestIndex(data.frequencies, freq)
      
      if (index !== -1) {
        setHoveredValues({
          frequency: data.frequencies[index],
          woofer: data.wooferResponse[index],
          tweeter: data.tweeterResponse[index],
          sum: data.sumResponse[index]
        })

        // Draw dots at intersection points
        ctx.fillStyle = '#3b82f6'
        if (visibleCurves.woofer) {
          const y = dbToY(data.wooferResponse[index], height)
          ctx.beginPath()
          ctx.arc(mouseX, y, 4, 0, 2 * Math.PI)
          ctx.fill()
        }

        ctx.fillStyle = '#10b981'
        if (visibleCurves.tweeter) {
          const y = dbToY(data.tweeterResponse[index], height)
          ctx.beginPath()
          ctx.arc(mouseX, y, 4, 0, 2 * Math.PI)
          ctx.fill()
        }

        ctx.fillStyle = '#f59e0b'
        if (visibleCurves.sum) {
          const y = dbToY(data.sumResponse[index], height)
          ctx.beginPath()
          ctx.arc(mouseX, y, 4, 0, 2 * Math.PI)
          ctx.fill()
        }
      }
    }
  }

  const freqToX = (freq: number, width: number): number => {
    const minFreq = Math.log10(20)
    const maxFreq = Math.log10(40000)
    return ((Math.log10(freq) - minFreq) / (maxFreq - minFreq)) * width
  }

  const xToFreq = (x: number, width: number): number => {
    const minFreq = Math.log10(20)
    const maxFreq = Math.log10(40000)
    const logFreq = (x / width) * (maxFreq - minFreq) + minFreq
    return Math.pow(10, logFreq)
  }

  const dbToY = (db: number, height: number): number => {
    const maxDb = 10
    const minDb = -50
    return ((maxDb - db) / (maxDb - minDb)) * height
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

  const drawSmoothCurve = (
    ctx: CanvasRenderingContext2D,
    frequencies: number[],
    response: number[],
    width: number,
    height: number
  ) => {
    if (frequencies.length < 2) return

    ctx.beginPath()
    
    // Start at first point
    let x = freqToX(frequencies[0], width)
    let y = dbToY(response[0], height)
    ctx.moveTo(x, y)

    // Draw smooth curve using quadratic bezier curves
    for (let i = 1; i < frequencies.length - 1; i++) {
      const x1 = freqToX(frequencies[i], width)
      const y1 = dbToY(response[i], height)
      const x2 = freqToX(frequencies[i + 1], width)
      const y2 = dbToY(response[i + 1], height)
      
      // Control point is at the midpoint
      const cpx = (x + x2) / 2
      const cpy = y1
      
      ctx.quadraticCurveTo(cpx, cpy, x1, y1)
      
      x = x1
      y = y1
    }
    
    // Draw to last point
    const lastX = freqToX(frequencies[frequencies.length - 1], width)
    const lastY = dbToY(response[response.length - 1], height)
    ctx.lineTo(lastX, lastY)
    
    ctx.stroke()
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

  const formatFrequency = (freq: number): string => {
    if (freq >= 1000) {
      return `${(freq / 1000).toFixed(1)}kHz`
    }
    return `${freq.toFixed(0)}Hz`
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
          <div className="font-semibold mb-1">{formatFrequency(hoveredValues.frequency)}</div>
          {visibleCurves.woofer && (
            <div className="flex items-center gap-2">
              <span className="w-2 h-2 bg-blue-500 rounded-full"></span>
              <span>Woofer: {hoveredValues.woofer.toFixed(1)}dB</span>
            </div>
          )}
          {visibleCurves.tweeter && (
            <div className="flex items-center gap-2">
              <span className="w-2 h-2 bg-green-500 rounded-full"></span>
              <span>Tweeter: {hoveredValues.tweeter.toFixed(1)}dB</span>
            </div>
          )}
          {visibleCurves.sum && (
            <div className="flex items-center gap-2">
              <span className="w-2 h-2 bg-amber-500 rounded-full"></span>
              <span>Sum: {hoveredValues.sum.toFixed(1)}dB</span>
            </div>
          )}
        </div>
      )}

      {/* Legend with toggles */}
      <div className="mt-3 flex items-center justify-center gap-4">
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
      </div>
    </div>
  )
}