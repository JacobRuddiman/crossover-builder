// components/ImpedanceChart.tsx
'use client'

import { useEffect, useRef, useState } from 'react'

interface ImpedanceChartProps {
  data: {
    frequencies: number[]
    wooferImpedance: number[]
    tweeterImpedance: number[]
    totalImpedance: number[]
  }
}

export default function ImpedanceChart({ data }: ImpedanceChartProps) {
  const canvasRef = useRef<HTMLCanvasElement>(null)
  const [mouseX, setMouseX] = useState<number | null>(null)
  const [hoveredValues, setHoveredValues] = useState<{
    frequency: number
    woofer: number
    tweeter: number
    total: number
  } | null>(null)
  const [visibleCurves, setVisibleCurves] = useState({
    woofer: true,
    tweeter: true,
    total: true
  })

  useEffect(() => {
    drawChart()
  }, [data, visibleCurves, mouseX])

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

    // Impedance grid lines (logarithmic)
    const impedanceLines = [1, 2, 4, 8, 16, 32, 64, 128]
    impedanceLines.forEach(z => {
      const y = impedanceToY(z, height)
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

    // Impedance labels
    ctx.textAlign = 'right'
    impedanceLines.forEach(z => {
      const y = impedanceToY(z, height)
      ctx.fillText(`${z}Ω`, 35, y + 4)
    })

    // Draw curves
    ctx.lineWidth = 2

    if (visibleCurves.woofer) {
      ctx.strokeStyle = '#3b82f6'
      drawSmoothCurve(ctx, data.frequencies, data.wooferImpedance, width, height)
    }

    if (visibleCurves.tweeter) {
      ctx.strokeStyle = '#10b981'
      drawSmoothCurve(ctx, data.frequencies, data.tweeterImpedance, width, height)
    }

    if (visibleCurves.total) {
      ctx.strokeStyle = '#f59e0b'
      ctx.lineWidth = 3
      drawSmoothCurve(ctx, data.frequencies, data.totalImpedance, width, height)
    }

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
        setHoveredValues({
          frequency: data.frequencies[index],
          woofer: data.wooferImpedance[index],
          tweeter: data.tweeterImpedance[index],
          total: data.totalImpedance[index]
        })

        // Draw dots
        if (visibleCurves.woofer) {
          ctx.fillStyle = '#3b82f6'
          const y = impedanceToY(data.wooferImpedance[index], height)
          ctx.beginPath()
          ctx.arc(mouseX, y, 4, 0, 2 * Math.PI)
          ctx.fill()
        }

        if (visibleCurves.tweeter) {
          ctx.fillStyle = '#10b981'
          const y = impedanceToY(data.tweeterImpedance[index], height)
          ctx.beginPath()
          ctx.arc(mouseX, y, 4, 0, 2 * Math.PI)
          ctx.fill()
        }

        if (visibleCurves.total) {
          ctx.fillStyle = '#f59e0b'
          const y = impedanceToY(data.totalImpedance[index], height)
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

  const impedanceToY = (z: number, height: number): number => {
    const minZ = Math.log10(1)
    const maxZ = Math.log10(200)
    return ((maxZ - Math.log10(z)) / (maxZ - minZ)) * height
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
    impedances: number[],
    width: number,
    height: number
  ) => {
    if (frequencies.length < 2) return

    ctx.beginPath()
    
    let x = freqToX(frequencies[0], width)
    let y = impedanceToY(impedances[0], height)
    ctx.moveTo(x, y)

    for (let i = 1; i < frequencies.length - 1; i++) {
      const x1 = freqToX(frequencies[i], width)
      const y1 = impedanceToY(impedances[i], height)
      const x2 = freqToX(frequencies[i + 1], width)
      const y2 = impedanceToY(impedances[i + 1], height)
      
      const cpx = (x + x2) / 2
      const cpy = y1
      
      ctx.quadraticCurveTo(cpx, cpy, x1, y1)
      
      x = x1
      y = y1
    }
    
    const lastX = freqToX(frequencies[frequencies.length - 1], width)
    const lastY = impedanceToY(impedances[impedances.length - 1], height)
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
          {visibleCurves.woofer && (
            <div className="flex items-center gap-2">
              <span className="w-2 h-2 bg-blue-500 rounded-full"></span>
              <span>Woofer: {hoveredValues.woofer.toFixed(1)}Ω</span>
            </div>
          )}
          {visibleCurves.tweeter && (
            <div className="flex items-center gap-2">
              <span className="w-2 h-2 bg-green-500 rounded-full"></span>
              <span>Tweeter: {hoveredValues.tweeter.toFixed(1)}Ω</span>
            </div>
          )}
          {visibleCurves.total && (
            <div className="flex items-center gap-2">
              <span className="w-2 h-2 bg-amber-500 rounded-full"></span>
              <span>Total: {hoveredValues.total.toFixed(1)}Ω</span>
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
          onClick={() => setVisibleCurves(prev => ({ ...prev, total: !prev.total }))}
          className={`flex items-center gap-2 px-2 py-1 rounded transition-opacity ${
            visibleCurves.total ? 'opacity-100' : 'opacity-40'
          }`}
        >
          <span className="w-3 h-3 bg-amber-500 rounded-full"></span>
          <span className="text-xs">Total</span>
        </button>
      </div>
    </div>
  )
}