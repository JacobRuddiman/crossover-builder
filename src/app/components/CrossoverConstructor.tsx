// components/CrossoverConstructor.tsx
'use client'

import { useState, useEffect } from 'react'
import ComponentModal from './ComponentModal'
import { Capacitor, Inductor, Resistor, Driver } from './ComponentIcons'

type ComponentType = 'capacitor' | 'inductor' | 'resistor' | 'driver'
type CrossoverOrder = '1st' | '2nd' | '3rd' | '4th'
type CrossoverType = '2-way' | '3-way'

interface Component {
  id: string
  type: ComponentType
  x: number
  y: number
  values: any
  label: string
  section: 'woofer' | 'midrange' | 'tweeter'
  parallel?: boolean
}

interface CrossoverConstructorProps {
  crossoverData: any
  setCrossoverData: (data: any) => void
}

// Default component values based on common crossover designs
const DEFAULT_VALUES = {
  '2-way': {
    '1st': {
      'L1': { value: '0.9', unit: 'mH', voltage: '100', dcResistance: '0.1' },
      'C1': { value: '14', unit: 'µF', voltage: '100', tolerance: '5' },
      'D1': { 
        driverType: 'woofer', 
        impedance: '8', 
        sensitivity: '88', 
        powerHandling: '100',
        frequencyResponse: generateWooferResponse()
      },
      'D2': { 
        driverType: 'tweeter', 
        impedance: '8', 
        sensitivity: '90', 
        powerHandling: '50',
        frequencyResponse: generateTweeterResponse()
      }
    },
    '2nd': {
      'L1': { value: '1.3', unit: 'mH', voltage: '100', dcResistance: '0.1' },
      'C2': { value: '10', unit: 'µF', voltage: '100', tolerance: '5' },
      'C1': { value: '10', unit: 'µF', voltage: '100', tolerance: '5' },
      'L2': { value: '1.3', unit: 'mH', voltage: '100', dcResistance: '0.1' },
      'D1': { 
        driverType: 'woofer', 
        impedance: '8', 
        sensitivity: '88', 
        powerHandling: '100',
        frequencyResponse: generateWooferResponse()
      },
      'D2': { 
        driverType: 'tweeter', 
        impedance: '8', 
        sensitivity: '90', 
        powerHandling: '50',
        frequencyResponse: generateTweeterResponse()
      }
    },
    '3rd': {
      'L1': { value: '0.6', unit: 'mH', voltage: '100', dcResistance: '0.1' },
      'C2': { value: '30', unit: 'µF', voltage: '100', tolerance: '5' },
      'L3': { value: '1.8', unit: 'mH', voltage: '100', dcResistance: '0.15' },
      'C1': { value: '5', unit: 'µF', voltage: '100', tolerance: '5' },
      'L2': { value: '0.4', unit: 'mH', voltage: '100', dcResistance: '0.05' },
      'C3': { value: '15', unit: 'µF', voltage: '100', tolerance: '5' },
      'D1': { 
        driverType: 'woofer', 
        impedance: '8', 
        sensitivity: '88', 
        powerHandling: '100',
        frequencyResponse: generateWooferResponse()
      },
      'D2': { 
        driverType: 'tweeter', 
        impedance: '8', 
        sensitivity: '90', 
        powerHandling: '50',
        frequencyResponse: generateTweeterResponse()
      }
    }
  },
  '3-way': {
    '2nd': {
      'L1': { value: '3.2', unit: 'mH', voltage: '100', dcResistance: '0.2' },
      'C2': { value: '40', unit: 'µF', voltage: '100', tolerance: '5' },
      'C3': { value: '33', unit: 'µF', voltage: '100', tolerance: '5' },
      'L4': { value: '0.8', unit: 'mH', voltage: '100', dcResistance: '0.1' },
      'L5': { value: '2.4', unit: 'mH', voltage: '100', dcResistance: '0.15' },
      'C6': { value: '12', unit: 'µF', voltage: '100', tolerance: '5' },
      'C7': { value: '4.7', unit: 'µF', voltage: '100', tolerance: '5' },
      'L8': { value: '0.3', unit: 'mH', voltage: '100', dcResistance: '0.05' },
      'D1': { 
        driverType: 'woofer', 
        impedance: '8', 
        sensitivity: '89', 
        powerHandling: '150',
        frequencyResponse: generateWooferResponse()
      },
      'D2': { 
        driverType: 'midrange', 
        impedance: '8', 
        sensitivity: '88', 
        powerHandling: '75',
        frequencyResponse: generateMidrangeResponse()
      },
      'D3': { 
        driverType: 'tweeter', 
        impedance: '8', 
        sensitivity: '90', 
        powerHandling: '50',
        frequencyResponse: generateTweeterResponse()
      }
    }
  }
}

// Generate realistic frequency response curves
function generateWooferResponse() {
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

function generateMidrangeResponse() {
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

function generateTweeterResponse() {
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

const LAYOUTS = {
  '2-way': {
    '1st': [
      { id: 'L1', type: 'inductor' as ComponentType, x: 200, y: 200, label: 'L1', section: 'woofer' as const },
      { id: 'D1', type: 'driver' as ComponentType, x: 350, y: 200, label: 'Woofer', section: 'woofer' as const },
      { id: 'C1', type: 'capacitor' as ComponentType, x: 200, y: 350, label: 'C1', section: 'tweeter' as const },
      { id: 'D2', type: 'driver' as ComponentType, x: 350, y: 350, label: 'Tweeter', section: 'tweeter' as const },
    ],
    '2nd': [
      { id: 'L1', type: 'inductor' as ComponentType, x: 200, y: 200, label: 'L1', section: 'woofer' as const },
      { id: 'C2', type: 'capacitor' as ComponentType, x: 300, y: 250, label: 'C2', section: 'woofer' as const, parallel: true },
      { id: 'D1', type: 'driver' as ComponentType, x: 400, y: 200, label: 'Woofer', section: 'woofer' as const },
      { id: 'C1', type: 'capacitor' as ComponentType, x: 200, y: 350, label: 'C1', section: 'tweeter' as const },
      { id: 'L2', type: 'inductor' as ComponentType, x: 300, y: 400, label: 'L2', section: 'tweeter' as const, parallel: true },
      { id: 'D2', type: 'driver' as ComponentType, x: 400, y: 350, label: 'Tweeter', section: 'tweeter' as const },
    ],
    '3rd': [
      { id: 'L1', type: 'inductor' as ComponentType, x: 150, y: 200, label: 'L1', section: 'woofer' as const },
      { id: 'C2', type: 'capacitor' as ComponentType, x: 250, y: 250, label: 'C2', section: 'woofer' as const, parallel: true },
      { id: 'L3', type: 'inductor' as ComponentType, x: 350, y: 250, label: 'L3', section: 'woofer' as const, parallel: true },
      { id: 'D1', type: 'driver' as ComponentType, x: 450, y: 200, label: 'Woofer', section: 'woofer' as const },
      { id: 'C1', type: 'capacitor' as ComponentType, x: 150, y: 350, label: 'C1', section: 'tweeter' as const },
      { id: 'L2', type: 'inductor' as ComponentType, x: 250, y: 400, label: 'L2', section: 'tweeter' as const, parallel: true },
      { id: 'C3', type: 'capacitor' as ComponentType, x: 350, y: 400, label: 'C3', section: 'tweeter' as const, parallel: true },
      { id: 'D2', type: 'driver' as ComponentType, x: 450, y: 350, label: 'Tweeter', section: 'tweeter' as const },
    ],
  },
  '3-way': {
    '2nd': [
      { id: 'L1', type: 'inductor' as ComponentType, x: 200, y: 150, label: 'L1', section: 'woofer' as const },
      { id: 'C2', type: 'capacitor' as ComponentType, x: 300, y: 200, label: 'C2', section: 'woofer' as const, parallel: true },
      { id: 'D1', type: 'driver' as ComponentType, x: 400, y: 150, label: 'Woofer', section: 'woofer' as const },
      { id: 'C3', type: 'capacitor' as ComponentType, x: 200, y: 300, label: 'C3', section: 'midrange' as const },
      { id: 'L4', type: 'inductor' as ComponentType, x: 300, y: 300, label: 'L4', section: 'midrange' as const },
      { id: 'L5', type: 'inductor' as ComponentType, x: 350, y: 350, label: 'L5', section: 'midrange' as const, parallel: true },
      { id: 'C6', type: 'capacitor' as ComponentType, x: 350, y: 250, label: 'C6', section: 'midrange' as const, parallel: true },
      { id: 'D2', type: 'driver' as ComponentType, x: 450, y: 300, label: 'Midrange', section: 'midrange' as const },
      { id: 'C7', type: 'capacitor' as ComponentType, x: 200, y: 450, label: 'C7', section: 'tweeter' as const },
      { id: 'L8', type: 'inductor' as ComponentType, x: 300, y: 500, label: 'L8', section: 'tweeter' as const, parallel: true },
      { id: 'D3', type: 'driver' as ComponentType, x: 400, y: 450, label: 'Tweeter', section: 'tweeter' as const },
    ],
  }
}

export default function CrossoverConstructor({ crossoverData, setCrossoverData }: CrossoverConstructorProps) {
  const [crossoverType, setCrossoverType] = useState<CrossoverType>('2-way')
  const [crossoverOrder, setCrossoverOrder] = useState<CrossoverOrder>('2nd')
  const [components, setComponents] = useState<Component[]>([])
  const [selectedComponent, setSelectedComponent] = useState<Component | null>(null)
  const [isModalOpen, setIsModalOpen] = useState(false)
  const [showFineTuning, setShowFineTuning] = useState(false)

  useEffect(() => {
    // Initialize components with default values
    const layout = LAYOUTS[crossoverType]?.[crossoverOrder] || LAYOUTS['2-way']['2nd']
    const defaults = DEFAULT_VALUES[crossoverType]?.[crossoverOrder] || {}
    
    const initialComponents = layout.map(comp => ({
      ...comp,
      values: defaults[comp.id] || {}
    }))
    
    setComponents(initialComponents)
  }, [crossoverType, crossoverOrder])

  useEffect(() => {
    // Update crossover data whenever components change
    setCrossoverData({
      type: crossoverType,
      order: crossoverOrder,
      components: components.filter(c => Object.keys(c.values).length > 0)
    })
  }, [components, crossoverType, crossoverOrder, setCrossoverData])

  const handleComponentClick = (component: Component) => {
    setSelectedComponent(component)
    setIsModalOpen(true)
  }

  const updateComponent = (id: string, values: any) => {
    const updated = components.map(comp => 
      comp.id === id ? { ...comp, values } : comp
    )
    setComponents(updated)
  }

  const updateComponentValue = (id: string, newValue: string) => {
    const component = components.find(c => c.id === id)
    if (!component) return

    const updated = components.map(comp => {
      if (comp.id === id) {
        return {
          ...comp,
          values: {
            ...comp.values,
            value: newValue
          }
        }
      }
      return comp
    })
    setComponents(updated)
  }

  const getAvailableOrders = (type: CrossoverType): CrossoverOrder[] => {
    if (type === '2-way') return ['1st', '2nd', '3rd']
    return ['2nd']
  }

  const drawConnections = () => {
    const paths: JSX.Element[] = []
    
    if (crossoverType === '2-way') {
      if (crossoverOrder === '2nd' || crossoverOrder === '3rd') {
        paths.push(
          <g key="2way-2nd">
            <line x1="50" y1="200" x2="200" y2="200" stroke="#4B5563" strokeWidth="2" />
            <line x1="250" y1="200" x2="400" y2="200" stroke="#4B5563" strokeWidth="2" />
            <line x1="250" y1="200" x2="300" y2="250" stroke="#4B5563" strokeWidth="2" />
            <line x1="350" y1="200" x2="300" y2="250" stroke="#4B5563" strokeWidth="2" />
            <line x1="50" y1="350" x2="200" y2="350" stroke="#4B5563" strokeWidth="2" />
            <line x1="250" y1="350" x2="400" y2="350" stroke="#4B5563" strokeWidth="2" />
            <line x1="250" y1="350" x2="300" y2="400" stroke="#4B5563" strokeWidth="2" />
            <line x1="350" y1="350" x2="300" y2="400" stroke="#4B5563" strokeWidth="2" />
            <line x1="80" y1="200" x2="80" y2="350" stroke="#4B5563" strokeWidth="2" />
          </g>
        )
      } else {
        paths.push(
          <g key="2way-1st">
            <line x1="50" y1="200" x2="200" y2="200" stroke="#4B5563" strokeWidth="2" />
            <line x1="250" y1="200" x2="350" y2="200" stroke="#4B5563" strokeWidth="2" />
            <line x1="50" y1="350" x2="200" y2="350" stroke="#4B5563" strokeWidth="2" />
            <line x1="250" y1="350" x2="350" y2="350" stroke="#4B5563" strokeWidth="2" />
            <line x1="80" y1="200" x2="80" y2="350" stroke="#4B5563" strokeWidth="2" />
          </g>
        )
      }
    }
    
    return paths
  }

  return (
    <div className="relative">
      {/* Configuration Controls */}
      <div className="mb-6 p-4 bg-gray-900 rounded-lg">
        <div className="flex items-center justify-between mb-4">
          <h2 className="text-xl font-semibold">Crossover Configuration</h2>
          <label className="flex items-center gap-2 text-sm">
            <input
              type="checkbox"
              checked={showFineTuning}
              onChange={(e) => setShowFineTuning(e.target.checked)}
              className="w-4 h-4 text-blue-600 bg-gray-700 border-gray-600 rounded focus:ring-blue-500"
            />
            <span>Show fine-tuning sliders</span>
          </label>
        </div>
        <div className="flex gap-4">
          <div className="flex-1">
            <label className="block text-sm font-medium mb-2">Type</label>
            <select
              value={crossoverType}
              onChange={(e) => {
                setCrossoverType(e.target.value as CrossoverType)
                if (e.target.value === '3-way') setCrossoverOrder('2nd')
              }}
              className="w-full bg-gray-800 border border-gray-700 rounded-lg px-3 py-2 focus:outline-none focus:border-blue-500"
            >
              <option value="2-way">2-Way</option>
              <option value="3-way">3-Way</option>
            </select>
          </div>
          <div className="flex-1">
            <label className="block text-sm font-medium mb-2">Order</label>
            <select
              value={crossoverOrder}
              onChange={(e) => setCrossoverOrder(e.target.value as CrossoverOrder)}
              className="w-full bg-gray-800 border border-gray-700 rounded-lg px-3 py-2 focus:outline-none focus:border-blue-500"
              disabled={crossoverType === '3-way'}
            >
              {getAvailableOrders(crossoverType).map(order => (
                <option key={order} value={order}>{order} Order ({parseInt(order) * 6} dB/octave)</option>
              ))}
            </select>
          </div>
        </div>
      </div>

      {/* Fine-tuning panel */}
      {showFineTuning && (
        <div className="mb-6 p-4 bg-gray-900 rounded-lg">
          <h3 className="text-lg font-semibold mb-3">Fine-tune Component Values</h3>
          <div className="space-y-3">
            {components.filter(c => c.type !== 'driver' && c.values?.value).map(component => {
              const value = parseFloat(component.values.value)
              const unit = component.values.unit
              
              // Set ranges based on component type and unit
              let min, max, step
              if (component.type === 'capacitor') {
                if (unit === 'µF') {
                  min = 0.1
                  max = 100
                  step = 0.1
                } else if (unit === 'nF') {
                  min = 10
                  max = 9999
                  step = 10
                } else {
                  min = 100
                  max = 9999
                  step = 100
                }
              } else if (component.type === 'inductor') {
                if (unit === 'mH') {
                  min = 0.1
                  max = 20
                  step = 0.1
                } else if (unit === 'µH') {
                  min = 10
                  max = 9999
                  step = 10
                } else {
                  min = 0.001
                  max = 0.1
                  step = 0.001
                }
              } else {
                min = 0.1
                max = 100
                step = 0.1
              }

              return (
                <div key={component.id} className="bg-gray-800 p-3 rounded-lg">
                  <div className="flex items-center justify-between mb-2">
                    <span className="text-sm font-medium">
                      {component.label} ({component.type === 'capacitor' ? 'Capacitor' : 'Inductor'})
                    </span>
                    <span className="text-sm text-gray-400">
                      {value}{unit}
                    </span>
                  </div>
                  <input
                    type="range"
                    min={min}
                    max={max}
                    step={step}
                    value={value}
                    onChange={(e) => updateComponentValue(component.id, e.target.value)}
                    className="w-full h-2 bg-gray-700 rounded-lg appearance-none cursor-pointer"
                  />
                  <div className="flex justify-between text-xs text-gray-500 mt-1">
                    <span>{min}{unit}</span>
                    <span>{max}{unit}</span>
                  </div>
                </div>
              )
            })}
          </div>
        </div>
      )}

      {/* Circuit Diagram */}
      <div className="relative w-full h-[600px] bg-gray-900 rounded-lg border-2 border-gray-800 overflow-hidden">
        {/* Input/Output Labels */}
        <div className="absolute left-8 top-1/2 transform -translate-y-1/2 text-gray-400">
          <div className="text-sm font-medium">INPUT</div>
          <div className="text-xs">+ −</div>
        </div>

        {/* Connection Lines */}
        <svg className="absolute inset-0 w-full h-full pointer-events-none">
          {drawConnections()}
        </svg>

        {/* Components */}
        {components.map((component) => (
          <div
            key={component.id}
            className={`absolute cursor-pointer transition-all hover:scale-110 ${
              component.values && Object.keys(component.values).length > 0 
                ? 'opacity-100' 
                : 'opacity-50'
            }`}
            style={{ 
              left: component.x - 24, 
              top: component.y - 24,
              transform: component.parallel ? 'rotate(90deg)' : 'none'
            }}
            onClick={() => handleComponentClick(component)}
          >
            {component.type === 'capacitor' && <Capacitor className="w-12 h-12 text-blue-400" />}
            {component.type === 'inductor' && <Inductor className="w-12 h-12 text-green-400" />}
            {component.type === 'resistor' && <Resistor className="w-12 h-12 text-orange-400" />}
            {component.type === 'driver' && <Driver className="w-12 h-12 text-purple-400" />}
            
            {/* Component label */}
            <span 
              className="absolute -top-6 left-1/2 transform -translate-x-1/2 text-xs text-gray-400"
              style={{ transform: component.parallel ? 'rotate(-90deg) translateX(-50%)' : 'translateX(-50%)' }}
            >
              {component.label}
            </span>
            
            {/* Component value */}
            {component.values?.value && (
              <span 
                className="absolute -bottom-6 left-1/2 transform -translate-x-1/2 text-xs bg-gray-800 px-2 py-1 rounded whitespace-nowrap"
                style={{ transform: component.parallel ? 'rotate(-90deg) translateX(-50%)' : 'translateX(-50%)' }}
              >
                {component.values.value}{component.values.unit}
              </span>
            )}
            
            {/* Driver info */}
            {component.type === 'driver' && component.values?.impedance && (
              <span 
                className="absolute -bottom-6 left-1/2 transform -translate-x-1/2 text-xs bg-gray-800 px-2 py-1 rounded whitespace-nowrap"
              >
                {component.values.impedance}Ω
              </span>
            )}
          </div>
        ))}

        {/* Section Labels */}
        <div className="absolute right-8 top-0 h-full flex flex-col justify-around py-8">
          {crossoverType === '2-way' ? (
            <>
              <div className="text-gray-400 text-sm">Low Pass (Woofer)</div>
              <div className="text-gray-400 text-sm">High Pass (Tweeter)</div>
            </>
          ) : (
            <>
              <div className="text-gray-400 text-sm">Low Pass (Woofer)</div>
              <div className="text-gray-400 text-sm">Band Pass (Mid)</div>
              <div className="text-gray-400 text-sm">High Pass (Tweeter)</div>
            </>
          )}
        </div>
      </div>

      {/* Component Modal */}
      {selectedComponent && (
        <ComponentModal
          isOpen={isModalOpen}
          onClose={() => setIsModalOpen(false)}
          component={selectedComponent}
          onUpdate={updateComponent}
          onDelete={() => {}}
          hideDelete={true}
        />
      )}
    </div>
  )
}