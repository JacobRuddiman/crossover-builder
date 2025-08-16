// components/DriverEQEditor.tsx
'use client'

import { useState, useEffect, useRef } from 'react'

interface DriverEQEditorProps {
  isOpen: boolean
  onClose: () => void
  driverType: string
  initialResponse?: {
    frequencies: number[]
    response: number[]
  }
  onUpdate: (response: any) => void
}

interface EQBand {
  frequency: number
  gain: number
  q: number
}

export default function DriverEQEditor({ isOpen, onClose, driverType, initialResponse, onUpdate }: DriverEQEditorProps) {
  const canvasRef = useRef<HTMLCanvasElement>(null)
  const [eqBands, setEqBands] = useState<EQBand[]>([
    { frequency: 100, gain: 0, q: 1 },
    { frequency: 500, gain: 0, q: 1 },
    { frequency: 2000, gain: 0, q: 1 },
    { frequency: 8000, gain: 0, q: 1 }
  ])
  const [selectedBand, setSelectedBand] = useState<number | null>(null)
  const [isDragging, setIsDragging] = useState(false)
  const [baseResponse, setBaseResponse] = useState(initialResponse)

  useEffect(() => {
    if (!baseResponse) {
      // Generate base response if not provided
      switch (driverType) {
        case 'woofer':
          setBaseResponse(generateWooferResponse())
          break
        case 'midrange':
          setBaseResponse(generateMidrangeResponse())
          break
        case 'tweeter':
          setBaseResponse(generateTweeterResponse())
          break
        default:
          setBaseResponse(generateFlatResponse())
      }
    }
  }, [driverType, baseResponse])

  useEffect(() => {
    drawResponse()
  }, [eqBands, baseResponse])

  const generateWooferResponse = () => {
    const frequencies = []
    const response = []
    
    for (let i = 0; i < 100; i++) {
      const freq = 20 * Math.pow(1000, i / 99)
      frequencies.push(freq)
      
      let db = 0
      if (freq < 40) {
        db = -12 * Math.log2(40 / freq)
      } else if (freq < 1000) {
        db = 0
      } else {
        db = -12 * Math.log2(freq / 1000)
      }
      
      db += Math.sin(Math.log10(freq) * 10) * 0.5
      response.push(db)
    }
    
    return { frequencies, response }
  }

  const generateMidrangeResponse = () => {
    const frequencies = []
    const response = []
    
    for (let i = 0; i < 100; i++) {
      const freq = 20 * Math.pow(1000, i / 99)
      frequencies.push(freq)
      
      let db = 0
      if (freq < 200) {
        db = -12 * Math.log2(200 / freq)
      } else if (freq < 5000) {
        db = 0
      } else {
        db = -6 * Math.log2(freq / 5000)
      }
      
      db += Math.sin(Math.log10(freq) * 8) * 0.3
      response.push(db)
    }
    
    return { frequencies, response }
  }

  const generateTweeterResponse = () => {
    const frequencies = []
    const response = []
    
    for (let i = 0; i < 100; i++) {
      const freq = 20 * Math.pow(1000, i / 99)
      frequencies.push(freq)
      
      let db = 0
      if (freq < 2000) {
        db = -18 * Math.log2(2000 / freq)
      } else if (freq < 15000) {
        db = 1
      } else {
        db = 1 - 3 * Math.log2(freq / 15000)
      }
      
      const resonance = 3 * Math.exp(-Math.pow((freq - 1500) / 300, 2))
      db += resonance
      
      response.push(db)
    }
    
    return { frequencies, response }
  }

  const generateFlatResponse = () => {
    const frequencies = []
    const response = []
    
    for (let i = 0; i < 100; i++) {
      const freq = 20 * Math.pow(1000, i / 99)
      frequencies.push(freq)
      response.push(0)
    }
    
    return { frequencies, response }
  }

  const applyEQ = (baseResponse: any) => {
    if (!baseResponse) return null

    const frequencies = baseResponse.frequencies
    const response = [...baseResponse.response]

    // Apply each EQ band
    eqBands.forEach(band => {
      frequencies.forEach((freq, i) => {
        const logDiff = Math.log10(freq / band.frequency)
        const effect = band.gain * Math.exp(-Math.pow(logDiff * band.q * 3, 2))
        response[i] += effect
      })
    })

    return { frequencies, response }
  }

  const drawResponse = () => {
    if (!canvasRef.current || !baseResponse) return

    const canvas = canvasRef.current
    const ctx = canvas.getContext('2d')
    if (!ctx) return

    const width = 600
    const height = 300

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

    // Frequency grid lines
    const freqLines = [20, 50, 100, 200, 500, 1000, 2000, 5000, 10000, 20000]
    freqLines.forEach(freq => {
      const x = freqToX(freq, width)
      ctx.beginPath()
      ctx.moveTo(x, 0)
      ctx.lineTo(x, height)
      ctx.stroke()
    })

    // dB grid lines
    const dbLines = [-20, -10, 0, 10, 20]
    dbLines.forEach(db => {
      const y = dbToY(db, height)
      ctx.beginPath()
      ctx.moveTo(0, y)
      ctx.lineTo(width, y)
      ctx.stroke()
    })

    // Draw labels
    ctx.fillStyle = '#9ca3af'
    ctx.font = '11px sans-serif'
    ctx.textAlign = 'center'
    freqLines.forEach(freq => {
      const x = freqToX(freq, width)
      const label = freq >= 1000 ? `${freq / 1000}k` : freq.toString()
      ctx.fillText(label, x, height - 5)
    })

    ctx.textAlign = 'right'
    dbLines.forEach(db => {
      const y = dbToY(db, height)
      ctx.fillText(`${db}dB`, 35, y + 4)
    })

    // Draw base response
    ctx.strokeStyle = '#4b5563'
    ctx.lineWidth = 1
    ctx.setLineDash([5, 5])
    drawCurve(ctx, baseResponse.frequencies, baseResponse.response, width, height)
    ctx.setLineDash([])

    // Draw EQ'd response
    const eqdResponse = applyEQ(baseResponse)
    if (eqdResponse) {
      ctx.strokeStyle = '#3b82f6'
      ctx.lineWidth = 2
      drawCurve(ctx, eqdResponse.frequencies, eqdResponse.response, width, height)
    }

    // Draw EQ bands
    eqBands.forEach((band, index) => {
      const x = freqToX(band.frequency, width)
      const y = dbToY(band.gain, height)
      
      ctx.fillStyle = selectedBand === index ? '#60a5fa' : '#3b82f6'
      ctx.beginPath()
      ctx.arc(x, y, 8, 0, 2 * Math.PI)
      ctx.fill()
      
      ctx.fillStyle = '#1f2937'
      ctx.beginPath()
      ctx.arc(x, y, 6, 0, 2 * Math.PI)
      ctx.fill()
      
      ctx.fillStyle = selectedBand === index ? '#60a5fa' : '#3b82f6'
      ctx.beginPath()
      ctx.arc(x, y, 4, 0, 2 * Math.PI)
      ctx.fill()
    })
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

  const dbToY = (db: number, height: number): number => {
    const maxDb = 30
    const minDb = -30
    return ((maxDb - db) / (maxDb - minDb)) * height
  }

  const yToDb = (y: number, height: number): number => {
    const maxDb = 30
    const minDb = -30
    return maxDb - (y / height) * (maxDb - minDb)
  }

  const drawCurve = (
    ctx: CanvasRenderingContext2D,
    frequencies: number[],
    response: number[],
    width: number,
    height: number
  ) => {
    ctx.beginPath()
    frequencies.forEach((freq, i) => {
      const x = freqToX(freq, width)
      const y = dbToY(response[i], height)
      if (i === 0) {
        ctx.moveTo(x, y)
      } else {
        ctx.lineTo(x, y)
      }
    })
    ctx.stroke()
  }

  const handleCanvasClick = (e: React.MouseEvent<HTMLCanvasElement>) => {
    const rect = canvasRef.current?.getBoundingClientRect()
    if (!rect) return

    const x = e.clientX - rect.left
    const y = e.clientY - rect.top

    // Check if clicking on a band
    let clickedBand = -1
    eqBands.forEach((band, index) => {
      const bandX = freqToX(band.frequency, 600)
      const bandY = dbToY(band.gain, 300)
      const distance = Math.sqrt(Math.pow(x - bandX, 2) + Math.pow(y - bandY, 2))
      if (distance < 10) {
        clickedBand = index
      }
    })

    if (clickedBand >= 0) {
      setSelectedBand(clickedBand)
      setIsDragging(true)
    }
  }

  const handleCanvasMove = (e: React.MouseEvent<HTMLCanvasElement>) => {
    if (!isDragging || selectedBand === null) return

    const rect = canvasRef.current?.getBoundingClientRect()
    if (!rect) return

    const x = e.clientX - rect.left
    const y = e.clientY - rect.top

    const newFreq = xToFreq(x, 600)
    const newGain = yToDb(y, 300)

    const updatedBands = [...eqBands]
    updatedBands[selectedBand] = {
      ...updatedBands[selectedBand],
      frequency: Math.max(20, Math.min(20000, newFreq)),
      gain: Math.max(-20, Math.min(20, newGain))
    }
    setEqBands(updatedBands)
  }

  const handleCanvasUp = () => {
    setIsDragging(false)
  }

  const handleSave = () => {
    const eqdResponse = applyEQ(baseResponse)
    onUpdate(eqdResponse)
    onClose()
  }

  const resetEQ = () => {
    setEqBands(eqBands.map(band => ({ ...band, gain: 0 })))
  }

  if (!isOpen) return null

  return (
    <div className="fixed inset-0 bg-black bg-opacity-75 flex items-center justify-center z-[60]">
      <div className="bg-gray-900 rounded-lg p-6 max-w-4xl w-full mx-4">
        <h2 className="text-2xl font-bold mb-4">Driver Frequency Response Editor</h2>
        
        <div className="mb-4">
          <canvas
            ref={canvasRef}
            onMouseDown={handleCanvasClick}
            onMouseMove={handleCanvasMove}
            onMouseUp={handleCanvasUp}
            onMouseLeave={handleCanvasUp}
            className="bg-gray-800 rounded-lg cursor-pointer"
          />
        </div>

        {/* EQ Band Controls */}
        <div className="grid grid-cols-4 gap-4 mb-4">
          {eqBands.map((band, index) => (
            <div
              key={index}
              className={`bg-gray-800 rounded-lg p-3 ${
                selectedBand === index ? 'ring-2 ring-blue-500' : ''
              }`}
              onClick={() => setSelectedBand(index)}
            >
              <h4 className="text-sm font-medium mb-2">Band {index + 1}</h4>
              <div className="space-y-2">
                <div>
                  <label className="text-xs text-gray-400">Frequency</label>
                  <input
                    type="number"
                    value={Math.round(band.frequency)}
                    onChange={(e) => {
                      const updatedBands = [...eqBands]
                      updatedBands[index].frequency = parseInt(e.target.value) || 1000
                      setEqBands(updatedBands)
                    }}
                    className="w-full bg-gray-700 rounded px-2 py-1 text-sm"
                  />
                </div>
                <div>
                  <label className="text-xs text-gray-400">Gain (dB)</label>
                  <input
                    type="number"
                    step="0.1"
                    value={band.gain.toFixed(1)}
                    onChange={(e) => {
                      const updatedBands = [...eqBands]
                      updatedBands[index].gain = parseFloat(e.target.value) || 0
                      setEqBands(updatedBands)
                    }}
                    className="w-full bg-gray-700 rounded px-2 py-1 text-sm"
                  />
                </div>
                <div>
                  <label className="text-xs text-gray-400">Q</label>
                  <input
                    type="number"
                    step="0.1"
                    value={band.q.toFixed(1)}
                    onChange={(e) => {
                      const updatedBands = [...eqBands]
                      updatedBands[index].q = parseFloat(e.target.value) || 1
                      setEqBands(updatedBands)
                    }}
                    className="w-full bg-gray-700 rounded px-2 py-1 text-sm"
                  />
                </div>
              </div>
            </div>
          ))}
        </div>

        <div className="flex items-center justify-between">
          <div className="text-sm text-gray-400">
            <span className="inline-block w-3 h-0.5 bg-gray-500 mr-2"></span>
            Original Response
            <span className="inline-block w-3 h-0.5 bg-blue-500 ml-4 mr-2"></span>
            EQ'd Response
          </div>
          
          <div className="flex gap-3">
            <button
              onClick={resetEQ}
              className="px-4 py-2 bg-gray-700 hover:bg-gray-600 rounded-lg transition-colors"
            >
              Reset
            </button>
            <button
              onClick={handleSave}
              className="px-4 py-2 bg-blue-600 hover:bg-blue-700 rounded-lg transition-colors"
            >
              Apply
            </button>
            <button
              onClick={onClose}
              className="px-4 py-2 bg-gray-700 hover:bg-gray-600 rounded-lg transition-colors"
            >
              Cancel
            </button>
          </div>
        </div>
      </div>
    </div>
  )
}