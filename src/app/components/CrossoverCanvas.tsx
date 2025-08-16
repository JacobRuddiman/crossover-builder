'use client'
import { useRef, useEffect } from 'react'
import { Component, ComponentType } from '../types/crossover'

interface CrossoverCanvasProps {
  components: Component[]
  onComponentClick: (component: Component) => void
  onCanvasClick: (x: number, y: number) => void
}

export default function CrossoverCanvas({ components, onComponentClick, onCanvasClick }: CrossoverCanvasProps) {
  const canvasRef = useRef<HTMLCanvasElement>(null)

  useEffect(() => {
    const canvas = canvasRef.current
    if (!canvas) return

    const ctx = canvas.getContext('2d')
    if (!ctx) return

    // Set canvas size
    canvas.width = canvas.offsetWidth
    canvas.height = canvas.offsetHeight

    // Clear canvas
    ctx.fillStyle = '#1f2937'
    ctx.fillRect(0, 0, canvas.width, canvas.height)

    // Draw grid
    drawGrid(ctx, canvas.width, canvas.height)

    // Draw components
    components.forEach(component => {
      drawComponent(ctx, component)
    })
  }, [components])

  const drawGrid = (ctx: CanvasRenderingContext2D, width: number, height: number) => {
    ctx.strokeStyle = '#374151'
    ctx.lineWidth = 1

    const gridSize = 20

    for (let x = 0; x <= width; x += gridSize) {
      ctx.beginPath()
      ctx.moveTo(x, 0)
      ctx.lineTo(x, height)
      ctx.stroke()
    }

    for (let y = 0; y <= height; y += gridSize) {
      ctx.beginPath()
      ctx.moveTo(0, y)
      ctx.lineTo(width, y)
      ctx.stroke()
    }
  }

  const drawComponent = (ctx: CanvasRenderingContext2D, component: Component) => {
    ctx.save()
    ctx.translate(component.x, component.y)

    switch (component.type) {
      case ComponentType.CAPACITOR:
        drawCapacitor(ctx, component)
        break
      case ComponentType.INDUCTOR:
        drawInductor(ctx, component)
        break
      case ComponentType.RESISTOR:
        drawResistor(ctx, component)
        break
      case ComponentType.SPEAKER:
        drawSpeaker(ctx, component)
        break
    }

    ctx.restore()
  }

  const drawCapacitor = (ctx: CanvasRenderingContext2D, component: Component) => {
    ctx.strokeStyle = '#60a5fa'
    ctx.fillStyle = '#60a5fa'
    ctx.lineWidth = 2

    // Draw capacitor symbol (two parallel lines)
    ctx.beginPath()
    ctx.moveTo(-15, -20)
    ctx.lineTo(-15, 20)
    ctx.moveTo(15, -20)
    ctx.lineTo(15, 20)
    ctx.stroke()

    // Draw connection points
    ctx.beginPath()
    ctx.moveTo(-30, 0)
    ctx.lineTo(-15, 0)
    ctx.moveTo(15, 0)
    ctx.lineTo(30, 0)
    ctx.stroke()

    // Draw label
    ctx.fillStyle = '#e5e7eb'
    ctx.font = '12px monospace'
    ctx.textAlign = 'center'
    ctx.fillText(`${component.value}${component.unit}`, 0, -30)
  }

  const drawInductor = (ctx: CanvasRenderingContext2D, component: Component) => {
    ctx.strokeStyle = '#34d399'
    ctx.fillStyle = '#34d399'
    ctx.lineWidth = 2

    // Draw inductor symbol (coil)
    ctx.beginPath()
    ctx.moveTo(-30, 0)
    ctx.lineTo(-20, 0)
    
    for (let i = 0; i < 4; i++) {
      ctx.arc(-10 + i * 10, 0, 5, Math.PI, 0, false)
    }
    
    ctx.lineTo(30, 0)
    ctx.stroke()

    // Draw label
    ctx.fillStyle = '#e5e7eb'
    ctx.font = '12px monospace'
    ctx.textAlign = 'center'
    ctx.fillText(`${component.value}${component.unit}`, 0, -25)
  }

  const drawResistor = (ctx: CanvasRenderingContext2D, component: Component) => {
    ctx.strokeStyle = '#fbbf24'
    ctx.fillStyle = '#fbbf24'
    ctx.lineWidth = 2

    // Draw resistor symbol (zigzag)
    ctx.beginPath()
    ctx.moveTo(-30, 0)
    ctx.lineTo(-15, 0)
    ctx.lineTo(-12, -8)
    ctx.lineTo(-8, 8)
    ctx.lineTo(-4, -8)
    ctx.lineTo(0, 8)
    ctx.lineTo(4, -8)
    ctx.lineTo(8, 8)
    ctx.lineTo(12, -8)
    ctx.lineTo(15, 0)
    ctx.lineTo(30, 0)
    ctx.stroke()

    // Draw label
    ctx.fillStyle = '#e5e7eb'
    ctx.font = '12px monospace'
    ctx.textAlign = 'center'
    ctx.fillText(`${component.value}${component.unit}`, 0, -20)
  }

  const drawSpeaker = (ctx: CanvasRenderingContext2D, component: Component) => {
    ctx.strokeStyle = '#f87171'
    ctx.fillStyle = '#f87171'
    ctx.lineWidth = 2

    // Draw speaker symbol (circle with cone)
    ctx.beginPath()
    ctx.arc(0, 0, 25, 0, 2 * Math.PI)
    ctx.stroke()

    ctx.beginPath()
    ctx.moveTo(-10, -10)
    ctx.lineTo(10, -5)
    ctx.lineTo(10, 5)
    ctx.lineTo(-10, 10)
    ctx.closePath()
    ctx.stroke()

    // Draw connection points
    ctx.beginPath()
    ctx.moveTo(-40, 0)
    ctx.lineTo(-25, 0)
    ctx.stroke()

    // Draw label
    ctx.fillStyle = '#e5e7eb'
    ctx.font = '12px monospace'
    ctx.textAlign = 'center'
    ctx.fillText(`${component.impedance || 8}Ω`, 0, 45)
  }

  const handleCanvasClick = (e: React.MouseEvent<HTMLCanvasElement>) => {
    const canvas = canvasRef.current
    if (!canvas) return

    const rect = canvas.getBoundingClientRect()
    const x = e.clientX - rect.left
    const y = e.clientY - rect.top

    // Check if click is on a component
    const clickedComponent = components.find(component => {
      const dx = x - component.x
      const dy = y - component.y
      return Math.sqrt(dx * dx + dy * dy) < 30
    })

    if (clickedComponent) {
      onComponentClick(clickedComponent)
    } else {
      onCanvasClick(x, y)
    }
  }

  return (
    <div className="w-full h-full bg-gray-900 rounded-lg border border-gray-700 overflow-hidden">
      <canvas
        ref={canvasRef}
        className="w-full h-96 cursor-pointer"
        onClick={handleCanvasClick}
      />
    </div>
  )
}