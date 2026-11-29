import React from 'react'
import {
  Thermometer,
  Droplets,
  Wind,
  Clock,
  Info,
  ArrowRight,
  ShieldAlert,
} from 'lucide-react'
import type { AirQualityData } from '../../types'
import { getCategoryBadgeColor } from '../../services/airQualityService'
import { CategoryBadge } from '../common/CategoryBadge'

interface AQIHeroCardProps {
  data: AirQualityData
  onNavigateTab: (tabId: string) => void
}

export const AQIHeroCard: React.FC<AQIHeroCardProps> = ({ data, onNavigateTab }) => {
  const badge = getCategoryBadgeColor(data.category)
  const whoRatio = Math.round((data.pm25 / 15) * 10) / 10

  // Plain English explanation of the current score
  let plainMeaning = 'Air quality is acceptable. Normal outdoor activities are fine.'
  if (data.aqi > 300) {
    plainMeaning = 'Severe smog alert. The air outside is toxic. Keep all family members indoors and run air filters.'
  } else if (data.aqi > 200) {
    plainMeaning = 'Very high smog levels. Avoid outdoor workouts or play. Wear an N95 mask if you must go out.'
  } else if (data.aqi > 100) {
    plainMeaning = 'Unhealthy for sensitive people. Children, elderly members, and asthma sufferers should take precautions.'
  } else if (data.aqi > 50) {
    plainMeaning = 'Moderate air quality. Safe for most people, but sensitive individuals should monitor how they feel.'
  }

  return (
    <div className="relative rounded-3xl bg-gradient-to-br from-white via-slate-50/80 to-sky-50/40 border border-slate-200/90 p-6 sm:p-8 shadow-sm overflow-hidden">
      {/* Ambient Atmospheric Tint */}
      <div
        className="absolute top-0 right-0 w-96 h-96 rounded-full opacity-10 blur-3xl pointer-events-none"
        style={{ backgroundColor: badge.hex }}
      />

      <div className="relative z-10 space-y-6">
        {/* Top Location & Category Bar */}
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div className="flex flex-wrap items-center gap-3">
            <span className="text-3xl">{data.location.flag}</span>
            <div>
              <div className="flex items-center gap-2">
                <h1 className="text-2xl sm:text-4xl font-black text-slate-900 tracking-tight">
                  {data.location.name}
                </h1>
                <CategoryBadge category={data.category} />
              </div>
              <p className="text-xs text-slate-500 font-medium mt-0.5">
                {data.location.region}, {data.location.country} • Live sensor network
              </p>
            </div>
          </div>

          {/* Timestamp Pill */}
          <div className="flex items-center gap-1.5 text-xs text-slate-600 bg-white border border-slate-200/90 px-3 py-1.5 rounded-xl shadow-2xs font-medium">
            <Clock className="w-3.5 h-3.5 text-emerald-600" />
            <span>Updated {new Date(data.timestamp).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}</span>
          </div>
        </div>

        {/* Hero Splash: Direct AQI Score & Human Meaning */}
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-center">
          {/* Main Giant AQI Display */}
          <div className="lg:col-span-5 flex items-baseline gap-4 sm:gap-6 bg-white/80 border border-slate-200/80 rounded-2xl p-5 shadow-2xs">
            <div className="flex flex-col">
              <span className="text-[11px] font-bold uppercase tracking-wider text-slate-400 mb-0.5">
                Current Air Quality
              </span>
              <div className="flex items-baseline gap-2">
                <span
                  className="text-7xl sm:text-8xl font-black tracking-tight leading-none"
                  style={{ color: badge.hex }}
                >
                  {data.aqi}
                </span>
                <span className="text-base font-bold text-slate-400">AQI</span>
              </div>
              <div className="flex items-center gap-1.5 text-xs text-slate-600 mt-2 font-medium">
                <span>Fine Soot (PM2.5):</span>
                <strong className="text-slate-900">{data.pm25} µg/m³</strong>
              </div>
            </div>

            {/* WHO Comparison Ribbon */}
            <div className="border-l border-slate-200 pl-4 py-1 flex flex-col justify-center">
              <span className="text-[10px] uppercase font-bold text-slate-400">vs WHO Target</span>
              <div className="text-2xl sm:text-3xl font-black text-rose-600">
                {whoRatio}x
              </div>
              <span className="text-[10px] text-slate-500 font-medium">above limit</span>
            </div>
          </div>

          {/* Plain Human Meaning Splash */}
          <div className="lg:col-span-7 flex flex-col justify-center space-y-3">
            <div className="flex items-center gap-2 text-xs font-bold uppercase tracking-wider text-cyan-700">
              <ShieldAlert className="w-4 h-4 text-cyan-600" />
              <span>What this means for your family right now</span>
            </div>
            <p className="text-base sm:text-lg text-slate-800 font-medium leading-relaxed">
              {plainMeaning}
            </p>

            {/* Quick Action Buttons */}
            <div className="flex flex-wrap items-center gap-2.5 pt-1">
              <button
                onClick={() => onNavigateTab('routine')}
                className="inline-flex items-center justify-center gap-1.5 px-4 py-2 rounded-xl bg-gradient-to-r from-cyan-600 to-blue-600 hover:from-cyan-500 hover:to-blue-500 text-white text-xs font-bold shadow-sm shadow-blue-500/20 active:scale-98 transition-all cursor-pointer"
              >
                <span>View Family Routine</span>
                <ArrowRight className="w-3.5 h-3.5" />
              </button>
              <button
                onClick={() => onNavigateTab('iaq-lab')}
                className="inline-flex items-center justify-center gap-1.5 px-3.5 py-2 rounded-xl bg-white hover:bg-slate-50 text-slate-700 border border-slate-200 text-xs font-semibold active:scale-98 transition-all cursor-pointer shadow-2xs"
              >
                <span>Indoor Air Hacks</span>
              </button>
            </div>
          </div>
        </div>

        {/* Ambient Environmental Ticker (Temp, Humidity, Wind) */}
        <div className="flex flex-wrap items-center gap-3 sm:gap-4 text-xs text-slate-600 pt-3 border-t border-slate-200/80">
          <div className="flex items-center gap-1.5 px-2.5 py-1 rounded-lg bg-white border border-slate-200/80 font-medium text-slate-700 shadow-2xs">
            <Thermometer className="w-3.5 h-3.5 text-cyan-600" />
            <span>{data.temperature}°C Temperature</span>
          </div>
          <div className="flex items-center gap-1.5 px-2.5 py-1 rounded-lg bg-white border border-slate-200/80 font-medium text-slate-700 shadow-2xs">
            <Droplets className="w-3.5 h-3.5 text-blue-600" />
            <span>{data.humidity}% Humidity</span>
          </div>
          <div className="flex items-center gap-1.5 px-2.5 py-1 rounded-lg bg-white border border-slate-200/80 font-medium text-slate-700 shadow-2xs">
            <Wind className="w-3.5 h-3.5 text-indigo-600" />
            <span>{data.windSpeed} km/h Wind Speed</span>
          </div>
          <div className="flex items-center gap-1.5 text-slate-500 text-[11px] ml-auto">
            <Info className="w-3.5 h-3.5 text-amber-500 shrink-0" />
            <span>WHO Guideline Safe Limit: 15 µg/m³</span>
          </div>
        </div>
      </div>
    </div>
  )
}
