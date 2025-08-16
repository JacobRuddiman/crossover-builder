// components/SimulatorSidebar.tsx (updated impedance calculation)
'use client'

import { useState, useEffect, useRef } from 'react'
import FrequencyResponseChart from './FrequencyResponseChart'
import ImpedanceChart from './ImpedanceChart'
import PhaseResponseChart from './PhaseResponseChart'
import PowerHandlingDisplay from './PowerHandlingDisplay'
import TimeDelayChart from './TimeDelayChart'
import GroupDelayChart from './GroupDelayChart'

interface SimulatorSidebarProps {
  isOpen: boolean
  setIsOpen: (open: boolean) => void
  crossoverData: any
}

interface SimulationResults {
  frequencyResponse: any
  impedance: any
  phaseResponse: any
  powerHandling: any
  timeDelay: any
  groupDelay: any
}

export default function SimulatorSidebar({ isOpen, setIsOpen, crossoverData }: SimulatorSidebarProps) {
  const [sidebarWidth, setSidebarWidth] = useState(384)
  const [isResizing, setIsResizing] = useState(false)
  const [isCalculating, setIsCalculating] = useState<string | null>(null)
  const [useDriverResponse, setUseDriverResponse] = useState(true)
  const [simulationResults, setSimulationResults] = useState<SimulationResults>({
    frequencyResponse: null,
    impedance: null,
    phaseResponse: null,
    powerHandling: null,
    timeDelay: null,
    groupDelay: null
  })
  const [expandedSections, setExpandedSections] = useState({
    frequencyResponse: true,
    impedance: false,
    phaseResponse: false,
    powerHandling: false,
    timeDelay: false,
    groupDelay: false
  })
  const sidebarRef = useRef<HTMLDivElement>(null)

  useEffect(() => {
    if (crossoverData?.components?.length > 0) {
      calculateAllResponses()
    }
  }, [crossoverData, useDriverResponse])

  const calculateAllResponses = async () => {
    setIsCalculating('frequencyResponse')
    const freqResponse = await calculateFrequencyResponse()
    setSimulationResults(prev => ({ ...prev, frequencyResponse: freqResponse }))
    
    setIsCalculating('impedance')
    const impedanceData = await calculateImpedance()
    setSimulationResults(prev => ({ ...prev, impedance: impedanceData }))
    
    setIsCalculating('phaseResponse')
    const phaseData = await calculatePhaseResponse()
    setSimulationResults(prev => ({ ...prev, phaseResponse: phaseData }))
    
    setIsCalculating('powerHandling')
    const powerData = await calculatePowerHandling()
    setSimulationResults(prev => ({ ...prev, powerHandling: powerData }))
    
    setIsCalculating(null)
  }

  const calculateTimeDelay = async () => {
    setIsCalculating('timeDelay')
    await new Promise(resolve => setTimeout(resolve, 500))
    
    const frequencies = []
    const wooferDelay = []
    const tweeterDelay = []
    
    const crossoverFreq = getCrossoverFrequency(crossoverData)
    const order = getFilterOrder(crossoverData)
    
    for (let i = 0; i < 200; i++) {
      const freq = 20 * Math.pow(2000, i / 199)
      frequencies.push(freq)
      
      const wooferPhaseDelay = calculatePhaseDelay(freq, crossoverFreq, order, 'lowpass')
      const tweeterPhaseDelay = calculatePhaseDelay(freq, crossoverFreq, order, 'highpass')
      
      wooferDelay.push(wooferPhaseDelay * 1000)
      tweeterDelay.push(tweeterPhaseDelay * 1000)
    }
    
    setSimulationResults(prev => ({ ...prev, timeDelay: { frequencies, wooferDelay, tweeterDelay } }))
    setIsCalculating(null)
  }

  const calculateGroupDelay = async () => {
    setIsCalculating('groupDelay')
    await new Promise(resolve => setTimeout(resolve, 500))
    
    const frequencies = []
    const wooferGroupDelay = []
    const tweeterGroupDelay = []
    
    const crossoverFreq = getCrossoverFrequency(crossoverData)
    const order = getFilterOrder(crossoverData)
    
    for (let i = 0; i < 200; i++) {
      const freq = 20 * Math.pow(2000, i / 199)
      frequencies.push(freq)
      
      const wooferGD = calculateGroupDelayValue(freq, crossoverFreq, order, 'lowpass')
      const tweeterGD = calculateGroupDelayValue(freq, crossoverFreq, order, 'highpass')
      
      wooferGroupDelay.push(wooferGD * 1000)
      tweeterGroupDelay.push(tweeterGD * 1000)
    }
    
    setSimulationResults(prev => ({ ...prev, groupDelay: { frequencies, wooferGroupDelay, tweeterGroupDelay } }))
    setIsCalculating(null)
  }

  const calculateFrequencyResponse = async () => {
    await new Promise(resolve => setTimeout(resolve, 300))
    
    const frequencies = []
    const wooferResponse = []
    const tweeterResponse = []
    const sumResponse = []
    
    const drivers = crossoverData.components?.filter((c: any) => c.type === 'driver') || []
    const wooferDriver = drivers.find((d: any) => d.values?.driverType === 'woofer')
    const tweeterDriver = drivers.find((d: any) => d.values?.driverType === 'tweeter')
    
    const wooferFreqResponse = useDriverResponse ? wooferDriver?.values?.frequencyResponse : null
    const tweeterFreqResponse = useDriverResponse ? tweeterDriver?.values?.frequencyResponse : null
    
    for (let i = 0; i < 500; i++) {
      const freq = 20 * Math.pow(2000, i / 499)
      frequencies.push(freq)
      
      const crossoverFreq = getCrossoverFrequency(crossoverData)
      const order = getFilterOrder(crossoverData)
      
      let wooferFilterDb = calculateButterworthResponse(freq, crossoverFreq, order, 'lowpass')
      let tweeterFilterDb = calculateButterworthResponse(freq, crossoverFreq, order, 'highpass')
      
      if (useDriverResponse) {
        if (wooferFreqResponse) {
          const driverDb = interpolateResponse(freq, wooferFreqResponse)
          wooferFilterDb += driverDb
        }
        if (tweeterFreqResponse) {
          const driverDb = interpolateResponse(freq, tweeterFreqResponse)
          tweeterFilterDb += driverDb
        }
      }
      
      wooferResponse.push(wooferFilterDb)
      tweeterResponse.push(tweeterFilterDb)
      
      const wooferPhase = calculatePhase(freq, crossoverFreq, order, 'lowpass')
      const tweeterPhase = calculatePhase(freq, crossoverFreq, order, 'highpass')
      
      const wooferLinear = Math.pow(10, wooferFilterDb / 20)
      const tweeterLinear = Math.pow(10, tweeterFilterDb / 20)
      
      const wooferReal = wooferLinear * Math.cos(wooferPhase)
      const wooferImag = wooferLinear * Math.sin(wooferPhase)
      const tweeterReal = tweeterLinear * Math.cos(tweeterPhase)
      const tweeterImag = tweeterLinear * Math.sin(tweeterPhase)
      
      const sumReal = wooferReal + tweeterReal
      const sumImag = wooferImag + tweeterImag
      const sumMag = Math.sqrt(sumReal * sumReal + sumImag * sumImag)
      
      sumResponse.push(20 * Math.log10(sumMag))
    }
    
    return { frequencies, wooferResponse, tweeterResponse, sumResponse }
  }

  const interpolateResponse = (targetFreq: number, response: any): number => {
    if (!response || !response.frequencies || !response.response) return 0
    
    const { frequencies, response: dbValues } = response
    
    let lowerIndex = 0
    let upperIndex = frequencies.length - 1
    
    for (let i = 0; i < frequencies.length - 1; i++) {
      if (frequencies[i] <= targetFreq && frequencies[i + 1] >= targetFreq) {
        lowerIndex = i
        upperIndex = i + 1
        break
      }
    }
    
    if (targetFreq <= frequencies[0]) return dbValues[0]
    if (targetFreq >= frequencies[frequencies.length - 1]) return dbValues[dbValues.length - 1]
    
    const logTarget = Math.log10(targetFreq)
    const logLower = Math.log10(frequencies[lowerIndex])
    const logUpper = Math.log10(frequencies[upperIndex])
    
    const ratio = (logTarget - logLower) / (logUpper - logLower)
    return dbValues[lowerIndex] + ratio * (dbValues[upperIndex] - dbValues[lowerIndex])
  }

  const calculateImpedance = async () => {
    await new Promise(resolve => setTimeout(resolve, 300))
    
    const frequencies = []
    const wooferImpedance = []
    const tweeterImpedance = []
    const totalImpedance = []
    
    const drivers = crossoverData.components?.filter((c: any) => c.type === 'driver') || []
    const wooferDriver = drivers.find((d: any) => d.values?.driverType === 'woofer')
    const tweeterDriver = drivers.find((d: any) => d.values?.driverType === 'tweeter')
    
    const nominalImpedance = parseFloat(drivers[0]?.values?.impedance || '8')
    
    for (let i = 0; i < 300; i++) {
      const freq = 20 * Math.pow(2000, i / 299)
      frequencies.push(freq)
      
      // Calculate with proper impedance modeling
      const wooferZ = calculateSectionImpedance(freq, 'woofer', crossoverData, nominalImpedance, wooferDriver, useDriverResponse)
      const tweeterZ = calculateSectionImpedance(freq, 'tweeter', crossoverData, nominalImpedance, tweeterDriver, useDriverResponse)
      
      wooferImpedance.push(wooferZ.magnitude)
      tweeterImpedance.push(tweeterZ.magnitude)
      
      // Parallel combination of the two sections
      const totalZ = calculateParallelImpedance([wooferZ, tweeterZ])
      totalImpedance.push(totalZ.magnitude)
    }
    
    return { frequencies, wooferImpedance, tweeterImpedance, totalImpedance }
  }

  const calculateSectionImpedance = (freq: number, section: string, data: any, nominalZ: number, driver: any, useDriverEQ: boolean) => {
    const components = data.components || []
    const sectionComponents = components.filter((c: any) => c.section === section && c.type !== 'driver')
    
    // Start with driver impedance
    let driverReal = nominalZ
    let driverImag = 0
    
    // Add driver impedance variation with frequency if driver EQ is enabled
    if (useDriverEQ && driver?.values?.frequencyResponse) {
      // Simple model: impedance rises with frequency due to voice coil inductance
      // and has a resonance peak
      const Le = 0.0005 // 0.5mH typical voice coil inductance
      driverImag = 2 * Math.PI * freq * Le * nominalZ
      
      // Add resonance peak (simplified)
      const fs = section === 'woofer' ? 50 : section === 'tweeter' ? 1500 : 500
      const Qms = 3
      const resonanceFactor = 1 + Qms * Math.pow(fs / freq - freq / fs, 2)
      if (Math.abs(freq - fs) < fs * 0.5) {
        driverReal = nominalZ * (1 + (resonanceFactor - 1) * Math.exp(-Math.pow((freq - fs) / (fs * 0.2), 2)))
      }
    }
    
    // Calculate the complete filter network impedance
    let totalReal = 0
    let totalImag = 0
    
    // Group components by series/parallel
    const seriesComponents = sectionComponents.filter((c: any) => !c.parallel)
    const parallelComponents = sectionComponents.filter((c: any) => c.parallel)
    
    // First calculate series components
    let seriesReal = 0
    let seriesImag = 0
    
    seriesComponents.forEach((comp: any) => {
      if (comp.type === 'capacitor' && comp.values?.value) {
        const cap = convertToFarads(parseFloat(comp.values.value), comp.values.unit)
        const capZ = -1 / (2 * Math.PI * freq * cap)
        seriesImag += capZ
      } else if (comp.type === 'inductor' && comp.values?.value) {
        const ind = convertToHenries(parseFloat(comp.values.value), comp.values.unit)
        const dcr = parseFloat(comp.values.dcResistance || '0.1')
        seriesReal += dcr
        seriesImag += 2 * Math.PI * freq * ind
      }
    })
    
    // The driver and series components form one branch
    const branch1Real = driverReal + seriesReal
    const branch1Imag = driverImag + seriesImag
    
    // Calculate parallel components as a separate branch
    if (parallelComponents.length > 0) {
      let parallelAdmittanceReal = 0
      let parallelAdmittanceImag = 0
      
      parallelComponents.forEach((comp: any) => {
        if (comp.type === 'capacitor' && comp.values?.value) {
          const cap = convertToFarads(parseFloat(comp.values.value), comp.values.unit)
          const capY = 2 * Math.PI * freq * cap
          parallelAdmittanceImag += capY
        } else if (comp.type === 'inductor' && comp.values?.value) {
          const ind = convertToHenries(parseFloat(comp.values.value), comp.values.unit)
          const dcr = parseFloat(comp.values.dcResistance || '0.1')
          const indZ = 2 * Math.PI * freq * ind
          const denominator = dcr * dcr + indZ * indZ
          if (denominator > 0) {
            parallelAdmittanceReal += dcr / denominator
            parallelAdmittanceImag -= indZ / denominator
          }
        }
      })
      
      // Convert branch1 to admittance
      const branch1Denominator = branch1Real * branch1Real + branch1Imag * branch1Imag
      if (branch1Denominator > 0) {
        const branch1AdmittanceReal = branch1Real / branch1Denominator
        const branch1AdmittanceImag = -branch1Imag / branch1Denominator
        
        // Total admittance
        const totalAdmittanceReal = branch1AdmittanceReal + parallelAdmittanceReal
        const totalAdmittanceImag = branch1AdmittanceImag + parallelAdmittanceImag
        
        // Convert back to impedance
        const admittanceDenominator = totalAdmittanceReal * totalAdmittanceReal + totalAdmittanceImag * totalAdmittanceImag
        if (admittanceDenominator > 0) {
          totalReal = totalAdmittanceReal / admittanceDenominator
          totalImag = -totalAdmittanceImag / admittanceDenominator
        } else {
          totalReal = branch1Real
          totalImag = branch1Imag
        }
      } else {
        totalReal = branch1Real
        totalImag = branch1Imag
      }
    } else {
      // No parallel components, just series
      totalReal = branch1Real
      totalImag = branch1Imag
    }
    
    return {
      real: totalReal,
      imag: totalImag,
      magnitude: Math.sqrt(totalReal * totalReal + totalImag * totalImag),
      phase: Math.atan2(totalImag, totalReal)
    }
  }

  const calculateParallelImpedance = (impedances: any[]) => {
    let admittanceReal = 0
    let admittanceImag = 0
    
    impedances.forEach(z => {
      const denominator = z.real * z.real + z.imag * z.imag
      if (denominator > 0) {
        admittanceReal += z.real / denominator
        admittanceImag -= z.imag / denominator
      }
    })
    
    const admittanceDenominator = admittanceReal * admittanceReal + admittanceImag * admittanceImag
    if (admittanceDenominator > 0) {
      const real = admittanceReal / admittanceDenominator
      const imag = -admittanceImag / admittanceDenominator
      
      return {
        real,
        imag,
        magnitude: Math.sqrt(real * real + imag * imag),
        phase: Math.atan2(imag, real)
      }
    }
    
    return {
      real: 1000000, // High impedance if calculation fails
      imag: 0,
      magnitude: 1000000,
      phase: 0
    }
  }

  const calculatePhaseResponse = async () => {
    await new Promise(resolve => setTimeout(resolve, 300))
    
    const frequencies = []
    const wooferPhase = []
    const tweeterPhase = []
    const acousticPhase = []
    
    const crossoverFreq = getCrossoverFrequency(crossoverData)
    const order = getFilterOrder(crossoverData)
    
    for (let i = 0; i < 300; i++) {
      const freq = 20 * Math.pow(2000, i / 299)
      frequencies.push(freq)
      
      const wooferPh = calculatePhase(freq, crossoverFreq, order, 'lowpass') * 180 / Math.PI
      const tweeterPh = calculatePhase(freq, crossoverFreq, order, 'highpass') * 180 / Math.PI
      
      wooferPhase.push(wooferPh)
      tweeterPhase.push(tweeterPh)
      
      const driverOffset = 0
      const acousticPh = tweeterPh + (360 * freq * driverOffset / 343)
      acousticPhase.push(acousticPh % 360)
    }
    
    return { frequencies, wooferPhase, tweeterPhase, acousticPhase }
  }

  const calculatePowerHandling = async () => {
    await new Promise(resolve => setTimeout(resolve, 200))
    
    const components = crossoverData.components || []
    const drivers = components.filter((c: any) => c.type === 'driver')
    const crossoverFreq = getCrossoverFrequency(crossoverData)
    
    const wooferPower = parseFloat(drivers.find((d: any) => d.section === 'woofer')?.values?.powerHandling || '100')
    const tweeterPower = parseFloat(drivers.find((d: any) => d.section === 'tweeter')?.values?.powerHandling || '50')
    
    const wooferPowerRatio = Math.log10(crossoverFreq / 20) / Math.log10(20000 / 20)
    const tweeterPowerRatio = 1 - wooferPowerRatio
    
    const resistors = components.filter((c: any) => c.type === 'resistor')
    const totalResistorPower = resistors.reduce((sum: number, r: any) => {
      const power = parseFloat(r.values?.powerRating || '0')
      return sum + power
    }, 0)
    
    return {
      woofer: {
        rating: wooferPower,
        typical: wooferPower * wooferPowerRatio * 0.3,
        maximum: wooferPower * wooferPowerRatio
      },
      tweeter: {
        rating: tweeterPower,
        typical: tweeterPower * tweeterPowerRatio * 0.3,
        maximum: tweeterPower * tweeterPowerRatio
      },
      system: {
        rating: Math.min(wooferPower, tweeterPower * 2),
        resistorDissipation: totalResistorPower
      },
      crossoverFrequency: crossoverFreq
    }
  }

  const exportData = () => {
    const exportData = {
      configuration: {
        type: crossoverData.type,
        order: crossoverData.order,
        components: crossoverData.components
      },
      simulationResults: {
        frequencyResponse: extractIntermittentData(simulationResults.frequencyResponse, 50),
        impedance: extractIntermittentData(simulationResults.impedance, 50),
        phaseResponse: extractIntermittentData(simulationResults.phaseResponse, 50),
        powerHandling: simulationResults.powerHandling,
        timeDelay: simulationResults.timeDelay ? extractIntermittentData(simulationResults.timeDelay, 30) : null,
        groupDelay: simulationResults.groupDelay ? extractIntermittentData(simulationResults.groupDelay, 30) : null
      },
      metadata: {
        exportDate: new Date().toISOString(),
        useDriverResponse: useDriverResponse
      }
    }

    const dataStr = JSON.stringify(exportData, null, 2)
    const dataUri = 'data:application/json;charset=utf-8,'+ encodeURIComponent(dataStr)
    
    const exportFileDefaultName = `crossover-design-${Date.now()}.json`
    
    const linkElement = document.createElement('a')
    linkElement.setAttribute('href', dataUri)
    linkElement.setAttribute('download', exportFileDefaultName)
    linkElement.click()
  }

  const extractIntermittentData = (data: any, points: number) => {
    if (!data || !data.frequencies) return null
    
    const step = Math.floor(data.frequencies.length / points)
    const result: any = {
      frequencies: [],
      metadata: { originalPoints: data.frequencies.length, exportedPoints: 0 }
    }
    
    Object.keys(data).forEach(key => {
      if (key !== 'frequencies' && Array.isArray(data[key])) {
        result[key] = []
      }
    })
    
    for (let i = 0; i < data.frequencies.length; i += step) {
      result.frequencies.push(data.frequencies[i])
      Object.keys(result).forEach(key => {
        if (key !== 'frequencies' && key !== 'metadata' && data[key]) {
          result[key].push(data[key][i])
        }
      })
    }
    
    result.metadata.exportedPoints = result.frequencies.length
    return result
  }

  const calculatePhaseDelay = (freq: number, crossoverFreq: number, order: number, type: 'lowpass' | 'highpass') => {
    const omega = 2 * Math.PI * freq
    const omegaC = 2 * Math.PI * crossoverFreq
    const ratio = omega / omegaC
    
    if (type === 'lowpass') {
      return order * Math.atan(ratio) / omega
    } else {
      return order * (Math.PI / 2 - Math.atan(ratio)) / omega
    }
  }

  const calculateGroupDelayValue = (freq: number, crossoverFreq: number, order: number, type: 'lowpass' | 'highpass') => {
    const omega = 2 * Math.PI * freq
    const omegaC = 2 * Math.PI * crossoverFreq
    const ratio = omega / omegaC
    
    if (type === 'lowpass') {
      return (order / omegaC) * (1 / (1 + ratio * ratio))
    } else {
      return (order / omegaC) * (ratio * ratio / (1 + ratio * ratio))
    }
  }

  const getCrossoverFrequency = (data: any): number => {
    const components = data.components || []
    const capacitor = components.find((c: any) => c.type === 'capacitor' && c.values?.value && !c.parallel)
    const inductor = components.find((c: any) => c.type === 'inductor' && c.values?.value && !c.parallel)
    const driver = components.find((c: any) => c.type === 'driver' && c.values?.impedance)
    
    if (!driver) return 1000
    
    const impedance = parseFloat(driver.values.impedance) || 8
    
    if (capacitor) {
      const cap = convertToFarads(parseFloat(capacitor.values.value), capacitor.values.unit)
      return 1 / (2 * Math.PI * impedance * cap)
    }
    
    if (inductor) {
      const ind = convertToHenries(parseFloat(inductor.values.value), inductor.values.unit)
      return impedance / (2 * Math.PI * ind)
    }
    
    return 1000
  }

  const getFilterOrder = (data: any): number => {
    const order = data.order || '2nd'
    return parseInt(order) || 2
  }

  const calculateButterworthResponse = (freq: number, crossoverFreq: number, order: number, type: 'lowpass' | 'highpass'): number => {
    const omega = freq / crossoverFreq
    
    if (type === 'lowpass') {
      const denominator = Math.sqrt(1 + Math.pow(omega, 2 * order))
      return 20 * Math.log10(1 / denominator)
    } else {
      const denominator = Math.sqrt(1 + Math.pow(1 / omega, 2 * order))
      return 20 * Math.log10(1 / denominator)
    }
  }

  const calculatePhase = (freq: number, crossoverFreq: number, order: number, type: 'lowpass' | 'highpass'): number => {
    const omega = freq / crossoverFreq
    
    if (type === 'lowpass') {
      return -order * Math.atan(omega)
    } else {
      return order * Math.atan(1 / omega) - order * Math.PI / 2
    }
  }

  const convertToFarads = (value: number, unit: string): number => {
    const multipliers: { [key: string]: number } = {
      'pF': 1e-12,
      'nF': 1e-9,
      'µF': 1e-6,
      'mF': 1e-3
    }
    return value * (multipliers[unit] || 1e-6)
  }

  const convertToHenries = (value: number, unit: string): number => {
    const multipliers: { [key: string]: number } = {
      'µH': 1e-6,
      'mH': 1e-3,
      'H': 1
    }
    return value * (multipliers[unit] || 1e-3)
  }

  const handleMouseDown = (e: React.MouseEvent) => {
    setIsResizing(true)
  }

  useEffect(() => {
    const handleMouseMove = (e: MouseEvent) => {
      if (!isResizing) return
      const newWidth = window.innerWidth - e.clientX
      setSidebarWidth(Math.max(300, Math.min(800, newWidth)))
    }

    const handleMouseUp = () => {
      setIsResizing(false)
    }

    if (isResizing) {
      document.addEventListener('mousemove', handleMouseMove)
      document.addEventListener('mouseup', handleMouseUp)
    }

    return () => {
      document.removeEventListener('mousemove', handleMouseMove)
      document.removeEventListener('mouseup', handleMouseUp)
    }
  }, [isResizing])

  const toggleSection = (section: keyof typeof expandedSections) => {
    setExpandedSections(prev => ({ ...prev, [section]: !prev[section] }))
  }

  if (!isOpen) return null

  return (
    <div
      ref={sidebarRef}
      className="fixed right-0 top-0 h-full bg-gray-900 border-l border-gray-800 shadow-xl"
      style={{ width: `${sidebarWidth}px` }}
    >
      {/* Resize handle */}
      <div
        className="absolute left-0 top-0 w-1 h-full cursor-ew-resize hover:bg-blue-500 transition-colors"
        onMouseDown={handleMouseDown}
      />

      {/* Header */}
      <div className="p-4 border-b border-gray-800 flex items-center justify-between">
        <h2 className="text-xl font-semibold">Simulator</h2>
        <div className="flex items-center gap-2">
          <button
            onClick={exportData}
            className="px-3 py-1 bg-green-600 hover:bg-green-700 rounded text-sm transition-colors"
            title="Export data as JSON"
          >
            Export
          </button>
          <button
            onClick={() => setIsOpen(false)}
            className="text-gray-400 hover:text-gray-200 transition-colors"
          >
            <svg className="w-6 h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M6 18L18 6M6 6l12 12" />
            </svg>
          </button>
        </div>
      </div>

      {/* Driver Response Toggle */}
      <div className="p-4 border-b border-gray-800">
        <label className="flex items-center gap-2 cursor-pointer">
          <input
            type="checkbox"
            checked={useDriverResponse}
            onChange={(e) => setUseDriverResponse(e.target.checked)}
            className="w-4 h-4 text-blue-600 bg-gray-700 border-gray-600 rounded focus:ring-blue-500"
          />
          <span className="text-sm">Include driver frequency response in calculations</span>
        </label>
      </div>

      {/* Content - rest remains the same */}
      <div className="p-4 overflow-y-auto h-[calc(100%-128px)] space-y-4">
        {/* All the existing sections */}
        {/* Frequency Response */}
        <div className="bg-gray-800 rounded-lg overflow-hidden">
          <button
            onClick={() => toggleSection('frequencyResponse')}
            className="w-full p-3 flex items-center justify-between hover:bg-gray-700 transition-colors"
          >
            <h3 className="text-lg font-medium flex items-center gap-2">
              Frequency Response
              {isCalculating === 'frequencyResponse' && (
                <div className="animate-spin rounded-full h-4 w-4 border-b-2 border-blue-500"></div>
              )}
            </h3>
            <svg 
              className={`w-5 h-5 transition-transform ${expandedSections.frequencyResponse ? 'rotate-180' : ''}`} 
              fill="none" 
              stroke="currentColor" 
              viewBox="0 0 24 24"
            >
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M19 9l-7 7-7-7" />
            </svg>
          </button>
          {expandedSections.frequencyResponse && (
            <div className="p-4 pt-0">
              {simulationResults.frequencyResponse ? (
                <FrequencyResponseChart data={simulationResults.frequencyResponse} />
              ) : (
                <div className="h-64 bg-gray-700 rounded-lg flex items-center justify-center">
                  <p className="text-gray-400">Configure components to see response</p>
                </div>
              )}
            </div>
          )}
        </div>

        {/* Impedance */}
        <div className="bg-gray-800 rounded-lg overflow-hidden">
          <button
            onClick={() => toggleSection('impedance')}
            className="w-full p-3 flex items-center justify-between hover:bg-gray-700 transition-colors"
          >
            <h3 className="text-lg font-medium flex items-center gap-2">
              Impedance
              {isCalculating === 'impedance' && (
                <div className="animate-spin rounded-full h-4 w-4 border-b-2 border-blue-500"></div>
              )}
            </h3>
            <svg 
              className={`w-5 h-5 transition-transform ${expandedSections.impedance ? 'rotate-180' : ''}`} 
              fill="none" 
              stroke="currentColor" 
              viewBox="0 0 24 24"
            >
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M19 9l-7 7-7-7" />
            </svg>
          </button>
          {expandedSections.impedance && (
            <div className="p-4 pt-0">
              {simulationResults.impedance ? (
                <ImpedanceChart data={simulationResults.impedance} />
              ) : (
                <div className="h-64 bg-gray-700 rounded-lg flex items-center justify-center">
                  <p className="text-gray-400">Configure components to see impedance</p>
                </div>
              )}
            </div>
          )}
        </div>

        {/* Phase Response */}
        <div className="bg-gray-800 rounded-lg overflow-hidden">
          <button
            onClick={() => toggleSection('phaseResponse')}
            className="w-full p-3 flex items-center justify-between hover:bg-gray-700 transition-colors"
          >
            <h3 className="text-lg font-medium flex items-center gap-2">
              Phase Response
              {isCalculating === 'phaseResponse' && (
                <div className="animate-spin rounded-full h-4 w-4 border-b-2 border-blue-500"></div>
              )}
            </h3>
            <svg 
              className={`w-5 h-5 transition-transform ${expandedSections.phaseResponse ? 'rotate-180' : ''}`} 
              fill="none" 
              stroke="currentColor" 
              viewBox="0 0 24 24"
            >
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M19 9l-7 7-7-7" />
            </svg>
          </button>
          {expandedSections.phaseResponse && (
            <div className="p-4 pt-0">
              {simulationResults.phaseResponse ? (
                <PhaseResponseChart data={simulationResults.phaseResponse} />
              ) : (
                <div className="h-64 bg-gray-700 rounded-lg flex items-center justify-center">
                  <p className="text-gray-400">Configure components to see phase</p>
                </div>
              )}
            </div>
          )}
        </div>

        {/* Power Handling */}
        <div className="bg-gray-800 rounded-lg overflow-hidden">
          <button
            onClick={() => toggleSection('powerHandling')}
            className="w-full p-3 flex items-center justify-between hover:bg-gray-700 transition-colors"
          >
            <h3 className="text-lg font-medium flex items-center gap-2">
              Power Handling
              {isCalculating === 'powerHandling' && (
                <div className="animate-spin rounded-full h-4 w-4 border-b-2 border-blue-500"></div>
              )}
            </h3>
            <svg 
              className={`w-5 h-5 transition-transform ${expandedSections.powerHandling ? 'rotate-180' : ''}`} 
              fill="none" 
              stroke="currentColor" 
              viewBox="0 0 24 24"
            >
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M19 9l-7 7-7-7" />
            </svg>
          </button>
          {expandedSections.powerHandling && (
            <div className="p-4 pt-0">
              {simulationResults.powerHandling ? (
                <PowerHandlingDisplay data={simulationResults.powerHandling} />
              ) : (
                <div className="bg-gray-700 rounded-lg p-4 flex items-center justify-center">
                  <p className="text-gray-400">Configure components to see power handling</p>
                </div>
              )}
            </div>
          )}
        </div>

        {/* Time Delay */}
        <div className="bg-gray-800 rounded-lg overflow-hidden">
          <button
            onClick={() => toggleSection('timeDelay')}
            className="w-full p-3 flex items-center justify-between hover:bg-gray-700 transition-colors"
          >
            <h3 className="text-lg font-medium flex items-center gap-2">
              Time Delay
              {isCalculating === 'timeDelay' && (
                <div className="animate-spin rounded-full h-4 w-4 border-b-2 border-blue-500"></div>
              )}
              <span className="text-xs text-gray-400">(Manual)</span>
            </h3>
            <div className="flex items-center gap-2">
              {!simulationResults.timeDelay && (
                <button
                  onClick={(e) => {
                    e.stopPropagation()
                    calculateTimeDelay()
                  }}
                  className="px-3 py-1 bg-blue-600 hover:bg-blue-700 rounded text-sm transition-colors"
                  disabled={isCalculating === 'timeDelay'}
                >
                  Calculate
                </button>
              )}
              <svg 
                className={`w-5 h-5 transition-transform ${expandedSections.timeDelay ? 'rotate-180' : ''}`} 
                fill="none" 
                stroke="currentColor" 
                viewBox="0 0 24 24"
              >
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M19 9l-7 7-7-7" />
              </svg>
            </div>
          </button>
          {expandedSections.timeDelay && (
            <div className="p-4 pt-0">
              {simulationResults.timeDelay ? (
                <TimeDelayChart data={simulationResults.timeDelay} />
              ) : (
                <div className="h-64 bg-gray-700 rounded-lg flex items-center justify-center">
                  <p className="text-gray-400">Click calculate to compute time delay</p>
                </div>
              )}
            </div>
          )}
        </div>

        {/* Group Delay */}
        <div className="bg-gray-800 rounded-lg overflow-hidden">
          <button
            onClick={() => toggleSection('groupDelay')}
            className="w-full p-3 flex items-center justify-between hover:bg-gray-700 transition-colors"
          >
            <h3 className="text-lg font-medium flex items-center gap-2">
              Group Delay
              {isCalculating === 'groupDelay' && (
                <div className="animate-spin rounded-full h-4 w-4 border-b-2 border-blue-500"></div>
              )}
              <span className="text-xs text-gray-400">(Manual)</span>
            </h3>
            <div className="flex items-center gap-2">
              {!simulationResults.groupDelay && (
                <button
                  onClick={(e) => {
                    e.stopPropagation()
                    calculateGroupDelay()
                  }}
                  className="px-3 py-1 bg-blue-600 hover:bg-blue-700 rounded text-sm transition-colors"
                  disabled={isCalculating === 'groupDelay'}
                >
                  Calculate
                </button>
              )}
              <svg 
                className={`w-5 h-5 transition-transform ${expandedSections.groupDelay ? 'rotate-180' : ''}`} 
                fill="none" 
                stroke="currentColor" 
                viewBox="0 0 24 24"
              >
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M19 9l-7 7-7-7" />
              </svg>
            </div>
          </button>
          {expandedSections.groupDelay && (
            <div className="p-4 pt-0">
              {simulationResults.groupDelay ? (
                <GroupDelayChart data={simulationResults.groupDelay} />
              ) : (
                <div className="h-64 bg-gray-700 rounded-lg flex items-center justify-center">
                  <p className="text-gray-400">Click calculate to compute group delay</p>
                </div>
              )}
            </div>
          )}
        </div>
      </div>
    </div>
  )
}