// components/PowerHandlingDisplay.tsx
'use client'

interface PowerHandlingDisplayProps {
  data: {
    woofer: {
      rating: number
      typical: number
      maximum: number
    }
    tweeter: {
      rating: number
      typical: number
      maximum: number
    }
    system: {
      rating: number
      resistorDissipation: number
    }
    crossoverFrequency: number
  }
}

export default function PowerHandlingDisplay({ data }: PowerHandlingDisplayProps) {
  const ProgressBar = ({ value, max, color }: { value: number, max: number, color: string }) => {
    const percentage = (value / max) * 100
    return (
      <div className="w-full bg-gray-600 rounded-full h-2 overflow-hidden">
        <div 
          className={`h-full rounded-full transition-all duration-300 ${color}`}
          style={{ width: `${percentage}%` }}
        />
      </div>
    )
  }

  return (
    <div className="space-y-4">
      {/* Woofer Power */}
      <div className="bg-gray-700 rounded-lg p-4">
        <h4 className="font-medium mb-3 text-blue-400">Woofer</h4>
        <div className="space-y-2">
          <div className="flex justify-between text-sm">
            <span>Rating</span>
            <span>{data.woofer.rating}W</span>
          </div>
          <div>
            <div className="flex justify-between text-sm mb-1">
              <span>Typical Power</span>
              <span>{data.woofer.typical.toFixed(0)}W</span>
            </div>
            <ProgressBar value={data.woofer.typical} max={data.woofer.rating} color="bg-blue-500" />
          </div>
          <div>
            <div className="flex justify-between text-sm mb-1">
              <span>Maximum Power</span>
              <span>{data.woofer.maximum.toFixed(0)}W</span>
            </div>
            <ProgressBar value={data.woofer.maximum} max={data.woofer.rating} color="bg-blue-600" />
          </div>
        </div>
      </div>

      {/* Tweeter Power */}
      <div className="bg-gray-700 rounded-lg p-4">
        <h4 className="font-medium mb-3 text-green-400">Tweeter</h4>
        <div className="space-y-2">
          <div className="flex justify-between text-sm">
            <span>Rating</span>
            <span>{data.tweeter.rating}W</span>
          </div>
          <div>
            <div className="flex justify-between text-sm mb-1">
              <span>Typical Power</span>
              <span>{data.tweeter.typical.toFixed(0)}W</span>
            </div>
            <ProgressBar value={data.tweeter.typical} max={data.tweeter.rating} color="bg-green-500" />
          </div>
          <div>
            <div className="flex justify-between text-sm mb-1">
              <span>Maximum Power</span>
              <span>{data.tweeter.maximum.toFixed(0)}W</span>
            </div>
            <ProgressBar value={data.tweeter.maximum} max={data.tweeter.rating} color="bg-green-600" />
          </div>
        </div>
      </div>

      {/* System Summary */}
      <div className="bg-gray-700 rounded-lg p-4">
        <h4 className="font-medium mb-3 text-amber-400">System</h4>
        <div className="space-y-2 text-sm">
          <div className="flex justify-between">
            <span>System Rating</span>
            <span className="font-medium">{data.system.rating.toFixed(0)}W</span>
          </div>
          <div className="flex justify-between">
            <span>Crossover Frequency</span>
            <span className="font-medium">
              {data.crossoverFrequency < 1000 
                ? `${data.crossoverFrequency.toFixed(0)}Hz`
                : `${(data.crossoverFrequency / 1000).toFixed(2)}kHz`
              }
            </span>
          </div>
          {data.system.resistorDissipation > 0 && (
            <div className="flex justify-between">
              <span>Resistor Dissipation</span>
              <span className="text-orange-400">{data.system.resistorDissipation.toFixed(1)}W</span>
            </div>
          )}
        </div>
      </div>

      {/* Info */}
      <div className="text-xs text-gray-400 p-2 bg-gray-800 rounded">
        <p className="mb-1">• Typical power assumes pink noise at -10dB from peak</p>
        <p className="mb-1">• Maximum power based on frequency distribution</p>
        <p>• System rating limited by component with lowest handling</p>
      </div>
    </div>
  )
}