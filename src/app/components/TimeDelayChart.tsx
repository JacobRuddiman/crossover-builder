// components/TimeDelayChart.tsx
'use client'

import { useEffect, useRef, useState } from 'react'

interface TimeDelayChartProps {
  data: {
    frequencies: number[]
    wooferDelay: number[]
    tweeterDelay: number[]
  }
}

export default function TimeDelayChart({ data }: TimeDelayChartProps) {
  const canvasRef = useRef<HTMLCanvasElement>(null)
  const [mouseX, setMouseX] = useState<number | null>(null)
  const [hoveredValues, setHoveredValues] = useState<{
    frequency: number
    woofer: number
    tweeter: number
    difference: number
  } | null>(null)

  useEffect(() => {
    drawChart()
  }, [data, mouseX])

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
    ctx.setLineDash([])

    // Frequency grid lines
    const freqLines = [20, 50, 100, 200, 500, 1000, 2000, 5000, 10000, 20000]
    freqLines.forEach(freq => {
      const x = freqToX(freq, width)
      ctx.beginPath()
      ctx.moveTo(x, 0)
      ctx.lineTo(x, height)
      ctx.stroke()
    })

    // Time grid lines (ms)
    const timeLines = [0, 0.1, 0.2, 0.5, 1, 2, 5]
    timeLines.forEach(time => {
      const y = timeToY(time, height)
      ctx.beginPath()
      ctx.moveTo(0, y)
      ctx.lineTo(width, y)
      ctx.stroke()
    })

    // Draw labels
    ctx.fillStyle = '#9ca3af'
    ctx.font = '11px sans-serif'
    
    // Frequency labels
    ctx.textAlign = 'center'
    freqLines.forEach(freq => {
      const x = freqToX(freq, width)
      const label = freq >= 1000 ? `${freq / 1000}k` : freq.toString()
      ctx.fillText(label, x, height - 5)
    })

    // Time labels
    ctx.textAlign = 'right'
    timeLines.forEach(time => {
      const y = timeToY(time, height)
      ctx.fillText(`${time}ms`, 35, y + 4)
    })

    // Draw curves
    ctx.lineWidth = 2

    // Woofer delay
    ctx.strokeStyle = '#3b82f6'
    drawSmoothCurve(ctx, data.frequencies, data.wooferDelay, width, height)

    // Tweeter delay
    ctx.strokeStyle = '#10b981'
    drawSmoothCurve(ctx, data.frequencies, data.tweeterDelay, width, height)

    // Draw hover line
    if (mouseX !== null && mouseX >= 0 && mouseX <= width) {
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
        const wooferVal = data.wooferDelay[index]
        const tweeterVal = data.tweeterDelay[index]
        setHoveredValues({
          frequency: data.frequencies[index],
          woofer: wooferVal,
          tweeter: tweeterVal,
          difference: Math.abs(wooferVal - tweeterVal)
        })

        // Draw dots
        ctx.fillStyle = '#3b82f6'
        const wooferY = timeToY(wooferVal, height)
        ctx.beginPath()
        ctx.arc(mouseX, wooferY, 4, 0, 2 * Math.PI)
        ctx.fill()

        ctx.fillStyle = '#10b981'
        const tweeterY = timeToY(tweeterVal, height)
        ctx.beginPath()
        ctx.arc(mouseX, tweeterY, 4, 0, 2 * Math.PI)
        ctx.fill()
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

  const timeToY = (time: number, height: number): number => {
    const maxTime = 5
    return (time / maxTime) * height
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
    delays: number[],
    width: number,
    height: number
  ) => {
    if (frequencies.length < 2) return

    ctx.beginPath()
    
    let x = freqToX(frequencies[0], width)
    let y = timeToY(delays[0], height)
    ctx.moveTo(x, y)

    for (let i = 1; i < frequencies.length - 1; i++) {
      const x1 = freqToX(frequencies[i], width)
      const y1 = timeToY(delays[i], height)
      const x2 = freqToX(frequencies[i + 1], width)
      const y2 = timeToY(delays[i + 1], height)
      
      const cpx = (x + x2) / 2
      const cpy = y1
      
      ctx.quadraticCurveTo(cpx, cpy, x1, y1)
      
      x = x1
      y = y1
    }
    
    const lastX = freqToX(frequencies[frequencies.length - 1], width)
    const lastY = timeToY(delays[delays.length - 1], height)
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
      <div className="bg-gray-700 rounded-lg p-2">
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
          <div className="flex items-center gap-2">
            <span className="w-2 h-2 bg-blue-500 rounded-full"></span>
            <span>Woofer: {hoveredValues.woofer.toFixed(3)}ms</span>
          </div>
          <div className="flex items-center gap-2">
            <span className="w-2 h-2 bg-green-500 rounded-full"></span>
            <span>Tweeter: {hoveredValues.tweeter.toFixed(3)}ms</span>
          </div>
          <div className="mt-1 pt-1 border-t border-gray-600">
            <span className="text-amber-400">Difference: {hoveredValues.difference.toFixed(3)}ms</span>
          </div>
        </div>
      )}

      {/* Legend */}
      <div className="mt-3 flex items-center justify-center gap-4">
        <div className="flex items-center gap-2">
          <span className="w-3 h-3 bg-blue-500 rounded-full"></span>
          <span className="text-xs">Woofer</span>
        </div>
        <div className="flex items-center gap-2">
          <span className="w-3 h-3 bg-green-500 rounded-full"></span>
          <span className="text-xs">Tweeter</span>
        </div>
      </div>

      {/* Info */}
      <div className="mt-3 text-xs text-gray-400 text-center">
        Time delay differences can affect imaging and coherence
      </div>
    </div>
  )
}