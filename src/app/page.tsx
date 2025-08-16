// app/page.tsx - Updated to handle the new resizable sidebar
'use client'

import { useState } from 'react'
import CrossoverConstructor from './components/CrossoverConstructor'
import SimulatorSidebar from './components/SimulatorSidebar'

export default function Home() {
  const [isSimulatorOpen, setIsSimulatorOpen] = useState(false)
  const [crossoverData, setCrossoverData] = useState({})

  return (
    <div className="min-h-screen bg-gray-950 text-gray-100">
      <div className="p-8">
        <div className="flex items-center justify-between mb-8">
          <h1 className="text-4xl font-bold text-gray-100">Crossover Designer</h1>
          <button
            onClick={() => setIsSimulatorOpen(!isSimulatorOpen)}
            className={`px-6 py-3 rounded-lg font-medium transition-colors ${
              isSimulatorOpen 
                ? 'bg-red-600 hover:bg-red-700' 
                : 'bg-blue-600 hover:bg-blue-700'
            }`}
          >
            {isSimulatorOpen ? 'Hide Simulator' : 'Show Simulator'}
          </button>
        </div>
        
        <CrossoverConstructor 
          crossoverData={crossoverData}
          setCrossoverData={setCrossoverData}
        />
      </div>
      
      <SimulatorSidebar 
        isOpen={isSimulatorOpen}
        setIsOpen={setIsSimulatorOpen}
        crossoverData={crossoverData}
      />
    </div>
  )
}