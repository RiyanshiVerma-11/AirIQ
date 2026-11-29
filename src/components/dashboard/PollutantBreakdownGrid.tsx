import React from 'react'
import { Gauge } from 'lucide-react'
import type { AirQualityData } from '../../types'

interface PollutantBreakdownGridProps {
  data: AirQualityData
}

export const PollutantBreakdownGrid: React.FC<PollutantBreakdownGridProps> = ({ data }) => {
  const pollutants = [
    {
      name: 'Tiny Dust (PM2.5)',
      value: data.pm25,
      unit: 'µg/m³',
      color: 'text-rose-600',
      bg: 'bg-rose-50/70 border-rose-200/80',
      source: 'Car exhaust and burning smoke that can reach deep into your lungs.',
    },
    {
      name: 'Road Dust (PM10)',
      value: data.pm10,
      unit: 'µg/m³',
      color: 'text-amber-600',
      bg: 'bg-amber-50/70 border-amber-200/80',
      source: 'Street dirt and construction dust that can make you cough or irritate eyes.',
    },
    {
      name: 'Traffic Gas (NO2)',
      value: data.no2,
      unit: 'µg/m³',
      color: 'text-orange-600',
      bg: 'bg-orange-50/70 border-orange-200/80',
      source: 'Fumes from trucks, buses, and heavy rush-hour traffic.',
    },
    {
      name: 'Smoke Gas (CO)',
      value: data.co,
      unit: 'mg/m³',
      color: 'text-purple-600',
      bg: 'bg-purple-50/70 border-purple-200/80',
      source: 'Invisible gas from idling cars, gas heaters, and wood fires.',
    },
    {
      name: 'Factory Fumes (SO2)',
      value: data.so2,
      unit: 'µg/m³',
      color: 'text-yellow-700',
      bg: 'bg-yellow-50/70 border-yellow-200/80',
      source: 'Smoke from coal power, factories, and brick kilns.',
    },
    {
      name: 'Afternoon Smog (O3)',
      value: data.o3,
      unit: 'µg/m³',
      color: 'text-blue-600',
      bg: 'bg-blue-50/70 border-blue-200/80',
      source: 'Harsh ground smog formed when bright sun hits car fumes.',
    },
  ]

  return (
    <div className="space-y-3">
      <div className="flex items-center justify-between text-xs">
        <div>
          <h2 className="text-xs font-bold uppercase tracking-wider text-slate-600 flex items-center gap-1.5">
            <Gauge className="w-3.5 h-3.5 text-cyan-600" />
            <span>What&apos;s Floating in the Air (Plain English)</span>
          </h2>
          <p className="text-[11px] text-slate-500 mt-0.5">
            Each number below shows what is in the air right now and where it comes from.
          </p>
        </div>
      </div>

      {/* Open, colorful metric columns (No heavy cards) */}
      <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-6 gap-5 pt-1">
        {pollutants.map((p, idx) => (
          <div
            key={idx}
            className="pt-2.5 border-t-2 border-slate-200 space-y-1"
          >
            <span className="text-[11px] font-bold text-slate-700 block truncate">{p.name}</span>
            <div className={`text-2xl sm:text-3xl font-black ${p.color}`}>
              {p.value}{' '}
              <span className="text-[11px] font-normal text-slate-500">{p.unit}</span>
            </div>
            <p className="text-[11px] text-slate-600 leading-snug line-clamp-3">
              {p.source}
            </p>
          </div>
        ))}
      </div>
    </div>
  )
}
