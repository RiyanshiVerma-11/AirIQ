import React from 'react'
import type { IAQSimulationInput } from '../../types'

interface IndoorSourcesSelectorProps {
  sources: IAQSimulationInput['indoorSources']
  onToggleSource: (key: keyof IAQSimulationInput['indoorSources']) => void
}

export const IndoorSourcesSelector: React.FC<IndoorSourcesSelectorProps> = ({
  sources,
  onToggleSource,
}) => {
  return (
    <div className="space-y-2 pt-2 border-t border-slate-200">
      <label className="text-xs font-semibold text-slate-700 block">
        Indoor Particulate Generation Sources:
      </label>
      <div className="grid grid-cols-2 gap-2 text-xs">
        <label className="flex items-center gap-2 p-2.5 rounded-lg bg-slate-50 border border-slate-200 cursor-pointer hover:bg-slate-100/80 transition-colors">
          <input
            type="checkbox"
            checked={sources.fryingCooking}
            onChange={() => onToggleSource('fryingCooking')}
            className="rounded bg-white border-slate-300 text-cyan-600 focus:ring-0"
          />
          <span className="text-slate-700 font-medium">High-Heat Frying</span>
        </label>

        <label className="flex items-center gap-2 p-2.5 rounded-lg bg-slate-50 border border-slate-200 cursor-pointer hover:bg-slate-100/80 transition-colors">
          <input
            type="checkbox"
            checked={sources.incenseCandles}
            onChange={() => onToggleSource('incenseCandles')}
            className="rounded bg-white border-slate-300 text-cyan-600 focus:ring-0"
          />
          <span className="text-slate-700 font-medium">Incense / Candles</span>
        </label>

        <label className="flex items-center gap-2 p-2.5 rounded-lg bg-slate-50 border border-slate-200 cursor-pointer hover:bg-slate-100/80 transition-colors">
          <input
            type="checkbox"
            checked={sources.unventedGasHeater}
            onChange={() => onToggleSource('unventedGasHeater')}
            className="rounded bg-white border-slate-300 text-cyan-600 focus:ring-0"
          />
          <span className="text-slate-700 font-medium">Unvented Gas Heater</span>
        </label>

        <label className="flex items-center gap-2 p-2.5 rounded-lg bg-slate-50 border border-slate-200 cursor-pointer hover:bg-slate-100/80 transition-colors">
          <input
            type="checkbox"
            checked={sources.smoking}
            onChange={() => onToggleSource('smoking')}
            className="rounded bg-white border-slate-300 text-cyan-600 focus:ring-0"
          />
          <span className="text-slate-700 font-medium">Indoor Smoking</span>
        </label>
      </div>
    </div>
  )
}
