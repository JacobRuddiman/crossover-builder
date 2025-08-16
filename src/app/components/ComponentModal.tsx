// components/ComponentModal.tsx
'use client'

import { useState, useEffect } from 'react'
import DriverEQEditor from './DriverEQEditor'

interface ComponentModalProps {
  isOpen: boolean
  onClose: () => void
  component: any
  onUpdate: (id: string, values: any) => void
  onDelete?: (id: string) => void
  hideDelete?: boolean
}

export default function ComponentModal({ 
  isOpen, 
  onClose, 
  component, 
  onUpdate, 
  onDelete,
  hideDelete = false 
}: ComponentModalProps) {
  const [values, setValues] = useState(component.values || {})
  const [showEQEditor, setShowEQEditor] = useState(false)

  useEffect(() => {
    setValues(component.values || {})
  }, [component])

  if (!isOpen) return null

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault()
    onUpdate(component.id, values)
    onClose()
  }

  const handleEQUpdate = (newResponse: any) => {
    setValues({ ...values, frequencyResponse: newResponse })
  }

  const getFields = () => {
    switch (component.type) {
      case 'capacitor':
        return (
          <>
            <div>
              <label className="block text-sm font-medium mb-2">Capacitance</label>
              <div className="flex gap-2">
                <input
                  type="number"
                  step="0.01"
                  value={values.value || ''}
                  onChange={(e) => setValues({ ...values, value: e.target.value })}
                  className="flex-1 bg-gray-800 border border-gray-700 rounded-lg px-3 py-2 focus:outline-none focus:border-blue-500"
                  placeholder="Value"
                  required
                />
                <select
                  value={values.unit || 'µF'}
                  onChange={(e) => setValues({ ...values, unit: e.target.value })}
                  className="bg-gray-800 border border-gray-700 rounded-lg px-3 py-2 focus:outline-none focus:border-blue-500"
                >
                  <option value="pF">pF</option>
                  <option value="nF">nF</option>
                  <option value="µF">µF</option>
                  <option value="mF">mF</option>
                </select>
              </div>
            </div>
            <div>
              <label className="block text-sm font-medium mb-2">Voltage Rating (V)</label>
              <input
                type="number"
                value={values.voltage || '100'}
                onChange={(e) => setValues({ ...values, voltage: e.target.value })}
                className="w-full bg-gray-800 border border-gray-700 rounded-lg px-3 py-2 focus:outline-none focus:border-blue-500"
                placeholder="Voltage rating"
              />
            </div>
          </>
        )
      case 'inductor':
        return (
          <>
            <div>
              <label className="block text-sm font-medium mb-2">Inductance</label>
              <div className="flex gap-2">
                <input
                  type="number"
                  step="0.01"
                  value={values.value || ''}
                  onChange={(e) => setValues({ ...values, value: e.target.value })}
                  className="flex-1 bg-gray-800 border border-gray-700 rounded-lg px-3 py-2 focus:outline-none focus:border-blue-500"
                  placeholder="Value"
                  required
                />
                <select
                  value={values.unit || 'mH'}
                  onChange={(e) => setValues({ ...values, unit: e.target.value })}
                  className="bg-gray-800 border border-gray-700 rounded-lg px-3 py-2 focus:outline-none focus:border-blue-500"
                >
                  <option value="µH">µH</option>
                  <option value="mH">mH</option>
                  <option value="H">H</option>
                </select>
              </div>
            </div>
            <div>
              <label className="block text-sm font-medium mb-2">DC Resistance (Ω)</label>
              <input
                type="number"
                step="0.01"
                value={values.dcResistance || '0.1'}
                onChange={(e) => setValues({ ...values, dcResistance: e.target.value })}
                className="w-full bg-gray-800 border border-gray-700 rounded-lg px-3 py-2 focus:outline-none focus:border-blue-500"
                placeholder="DC Resistance"
              />
            </div>
          </>
        )
      case 'driver':
        return (
          <>
            <div>
              <label className="block text-sm font-medium mb-2">Nominal Impedance (Ω)</label>
              <select
                value={values.impedance || '8'}
                onChange={(e) => setValues({ ...values, impedance: e.target.value })}
                className="w-full bg-gray-800 border border-gray-700 rounded-lg px-3 py-2 focus:outline-none focus:border-blue-500"
              >
                <option value="4">4 Ω</option>
                <option value="8">8 Ω</option>
                <option value="16">16 Ω</option>
              </select>
            </div>
            <div>
              <label className="block text-sm font-medium mb-2">Sensitivity (dB SPL @ 1W/1m)</label>
              <input
                type="number"
                step="0.1"
                value={values.sensitivity || '87'}
                onChange={(e) => setValues({ ...values, sensitivity: e.target.value })}
                className="w-full bg-gray-800 border border-gray-700 rounded-lg px-3 py-2 focus:outline-none focus:border-blue-500"
                placeholder="Sensitivity"
              />
            </div>
            <div>
              <label className="block text-sm font-medium mb-2">Power Handling (W RMS)</label>
              <input
                type="number"
                value={values.powerHandling || '100'}
                onChange={(e) => setValues({ ...values, powerHandling: e.target.value })}
                className="w-full bg-gray-800 border border-gray-700 rounded-lg px-3 py-2 focus:outline-none focus:border-blue-500"
                placeholder="RMS Power"
              />
            </div>
            <div>
              <label className="block text-sm font-medium mb-2">Frequency Response</label>
              <button
                type="button"
                onClick={() => setShowEQEditor(true)}
                className="w-full bg-gray-700 hover:bg-gray-600 text-white font-medium py-2 px-4 rounded-lg transition-colors text-sm"
              >
                Edit Frequency Response
              </button>
            </div>
          </>
        )
      default:
        return null
    }
  }

  return (
    <>
      <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50">
        <div className="bg-gray-900 rounded-lg p-6 w-96 max-h-[90vh] overflow-y-auto">
          <h2 className="text-2xl font-bold mb-4">{component.label} Properties</h2>
          
          <form onSubmit={handleSubmit} className="space-y-4">
            {getFields()}
            
            <div className="flex gap-3 mt-6">
              <button
                type="submit"
                className="flex-1 bg-blue-600 hover:bg-blue-700 text-white font-medium py-2 px-4 rounded-lg transition-colors"
              >
                Save
              </button>
              {!hideDelete && onDelete && (
                <button
                  type="button"
                  onClick={() => {
                    onDelete(component.id)
                    onClose()
                  }}
                  className="bg-red-600 hover:bg-red-700 text-white font-medium py-2 px-4 rounded-lg transition-colors"
                >
                  Delete
                </button>
              )}
              <button
                type="button"
                onClick={onClose}
                className="bg-gray-700 hover:bg-gray-600 text-white font-medium py-2 px-4 rounded-lg transition-colors"
              >
                Cancel
              </button>
            </div>
          </form>
        </div>
      </div>

      {/* Driver EQ Editor Modal */}
      {showEQEditor && component.type === 'driver' && (
        <DriverEQEditor
          isOpen={showEQEditor}
          onClose={() => setShowEQEditor(false)}
          driverType={values.driverType || 'woofer'}
          initialResponse={values.frequencyResponse}
          onUpdate={handleEQUpdate}
        />
      )}
    </>
  )
}