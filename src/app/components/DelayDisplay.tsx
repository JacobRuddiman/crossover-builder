'use client'

interface DelayDisplayProps {
  data: {
    wooferDelay: number
    tweeterDelay: number
    relativeDifference: number
    acousticOffset: number
  }
}

export default function DelayDisplay({ data }: DelayDisplayProps) {
  const totalDelay = data.relativeDifference + data.acousticOffset

  return (
    <div className="space-y-4">
      {/* Summary */}
      <div className="bg-gray-800 rounded-lg p-4">
        <h4 className="font-medium mb-3">Time Alignment Summary</h4>
        <div className="grid grid-cols-2 gap-4">
          <div className="text-center">
            <div className="text-2xl font-bold text-blue-400">
              {data.wooferDelay.toFixed(2)}ms
            </div>
            <div className="text-xs text-gray-400">Woofer Electrical</div>
          </div>
          <div className="text-center">
            <div className="text-2xl font-bold text-green-400">
              {data.tweeterDelay.toFixed(2)}ms
            </div>
            <div className="text-xs text-gray-400">Tweeter Electrical</div>
          </div>
        </div>
        
        <div className="mt-4 pt-4 border-t border-gray-700">
          <div className="text-center">
            <div className="text-xl font-bold text-amber-400">
              {totalDelay.toFixed(2)}ms
            </div>
            <div className="text-xs text-gray-400">Total Phase Offset</div>
          </div>
        </div>
      </div>

      {/* Breakdown */}
      <div className="bg-gray-800 rounded-lg p-4">
        <h4 className="font-medium mb-3">Delay Breakdown</h4>
        <div className="space-y-3">
          <div className="flex items-center justify-between p-2 bg-gray-700 rounded">
            <div>
              <div className="text-sm font-medium">Electrical Phase Delay</div>
              <div className="text-xs text-gray-400">From crossover filter response</div>
            </div>
            <div className="text-sm font-bold">
              {data.relativeDifference.toFixed(2)}ms
            </div>
          </div>
          
          <div className="flex items-center justify-between p-2 bg-gray-700 rounded">
            <div>
              <div className="text-sm font-medium">Acoustic Path Difference</div>
              <div className="text-xs text-gray-400">Typical driver spacing offset</div>
            </div>
            <div className="text-sm font-bold">
              {data.acousticOffset.toFixed(2)}ms
            </div>
          </div>
        </div>
      </div>

      {/* Visual Timeline */}
      <div className="bg-gray-800 rounded-lg p-4">
        <h4 className="font-medium mb-3">Phase Alignment</h4>
        <div className="relative">
          {/* Timeline */}
          <div className="flex items-center justify-between mb-4">
            <span className="text-xs text-gray-400">0ms</span>
            <span className="text-xs text-gray-400">{totalDelay.toFixed(1)}ms</span>
          </div>
          
          {/* Woofer timeline */}
          <div className="mb-3">
            <div className="text-sm mb-1">Woofer</div>
            <div className="relative w-full h-4 bg-gray-700 rounded">
              <div 
                className="absolute left-0 top-0 h-full bg-blue-500 rounded"
                style={{ width: `${(data.wooferDelay / totalDelay) * 100}%` }}
              />
            </div>
          </div>
          
          {/* Tweeter timeline */}
          <div className="mb-3">
            <div className="text-sm mb-1">Tweeter</div>
            <div className="relative w-full h-4 bg-gray-700 rounded">
              <div 
                className="absolute left-0 top-0 h-full bg-green-500 rounded"
                style={{ width: `${(data.tweeterDelay / totalDelay) * 100}%` }}
              />
            </div>
          </div>
        </div>
        
        <div className="mt-4 p-3 bg-blue-900/20 border border-blue-700 rounded">
          <div className="flex items-center gap-2 text-blue-400">
            <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M13 16h-1v-4h-1m1-4h.01M21 12a9 9 0 11-18 0 9 9 0 0118 0z" />
            </svg>
            <span className="text-sm font-medium">Note</span>
          </div>
          <p className="text-xs text-blue-300 mt-1">
            Consider driver positioning or electrical delay networks to minimize phase differences at crossover frequency.
          </p>
        </div>
      </div>

      {/* Recommendations */}
      <div className="bg-gray-800 rounded-lg p-4">
        <h4 className="font-medium mb-3">Alignment Recommendations</h4>
        <div className="space-y-2 text-sm">
          {totalDelay > 1 && (
            <div className="p-2 bg-red-900/20 border border-red-700 rounded text-red-300">
              • Consider driver repositioning or delay network {totalDelay.toFixed(1)} ms offset
            </div>
          )}
          {totalDelay > 0.5 && totalDelay <= 1 && (
            <div className="p-2 bg-yellow-900/20 border border-yellow-700 rounded text-yellow-300">
              • Moderate phase offset - may benefit from time alignment
            </div>
          )}
          {totalDelay <= 0.5 && (
            <div className="p-2 bg-green-900/20 border border-green-700 rounded text-green-300">
              • Good phase alignment - minimal correction needed
            </div>
          )}
          
          <div className="text-xs text-gray-400 mt-3">
            Recommendations based on crossover frequency of {(1000).toFixed(0)}Hz and typical driver spacing.
          </div>
        </div>
      </div>
    </div>
  )
}