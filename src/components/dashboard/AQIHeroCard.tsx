import React, { useState } from 'react'
import {
  Thermometer,
  Droplets,
  Wind,
  Clock,
  Info,
  ArrowRight,
  ShieldAlert,
  Calendar,
  CheckCircle2,
  XCircle,
  AlertTriangle,
  MapPin,
  Loader2,
} from 'lucide-react'
import type { AirQualityData, LocationData } from '../../types'
import { getCategoryBadgeColor } from '../../services/airQualityService'
import { detectUserGeolocation } from '../../services/geocodingService'
import { getErrorMessage } from '../../utils/errorUtils'
import { CategoryBadge } from '../common/CategoryBadge'

interface AQIHeroCardProps {
  data: AirQualityData
  onNavigateTab: (tabId: string) => void
  onSelectLocation?: (loc: LocationData) => void
}

type QuickCheckId = 'windows' | 'exercise' | 'mask' | 'kids'

export const AQIHeroCard: React.FC<AQIHeroCardProps> = ({ data, onNavigateTab, onSelectLocation }) => {
  const badge = getCategoryBadgeColor(data.category)
  const whoRatio = Math.round((data.pm25 / 15) * 10) / 10
  const [selectedCheck, setSelectedCheck] = useState<QuickCheckId>('windows')
  const [isDetectingGps, setIsDetectingGps] = useState(false)
  const [gpsError, setGpsError] = useState<string | null>(null)

  const handleCheckLiveLocation = async () => {
    if (!onSelectLocation) return
    setGpsError(null)
    setIsDetectingGps(true)
    try {
      const loc = await detectUserGeolocation()
      if (loc) {
        onSelectLocation(loc)
      }
    } catch (err: unknown) {
      setGpsError(getErrorMessage(err, 'Could not access GPS location.'))
    } finally {
      setIsDetectingGps(false)
    }
  }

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

  // Interactive decision matrix based on live AQI
  const quickChecks: {
    id: QuickCheckId
    label: string
    status: 'safe' | 'caution' | 'avoid'
    verdict: string
    tip: string
  }[] = [
    {
      id: 'windows',
      label: 'Open Windows?',
      status: data.aqi <= 75 ? 'safe' : data.aqi <= 150 ? 'caution' : 'avoid',
      verdict:
        data.aqi <= 75
          ? 'Yes — Safe for cross-ventilation'
          : data.aqi <= 150
            ? 'Short 10-min flush only (midday)'
            : 'Keep sealed — Use purifier indoors',
      tip:
        data.aqi > 150
          ? `Outside dust is ${data.pm25} µg/m³ (${whoRatio}x higher than safe). Wait for 12:30–3:30 PM to open windows.`
          : 'Fresh outside air will help keep your home feeling fresh.',
    },
    {
      id: 'exercise',
      label: 'Outdoor Workout?',
      status: data.aqi <= 80 ? 'safe' : data.aqi <= 150 ? 'caution' : 'avoid',
      verdict:
        data.aqi <= 80
          ? 'Good to go outside'
          : data.aqi <= 150
            ? 'Light walk only — skip hard running'
            : 'Exercise indoors today',
      tip:
        data.aqi > 150
          ? 'Breathing hard outside pulls 5–10x more dirty dust deep into your lungs.'
          : 'Air looks okay for a light walk or gentle exercise.',
    },
    {
      id: 'mask',
      label: 'Wear N95 Mask?',
      status: data.aqi <= 100 ? 'safe' : data.aqi <= 180 ? 'caution' : 'avoid',
      verdict:
        data.aqi <= 100
          ? 'Not needed for most people'
          : data.aqi <= 180
            ? 'Good idea for travel & sensitive groups'
            : 'Wear an N95 mask outside',
      tip:
        data.aqi > 100
          ? 'Cloth or thin surgical masks do not stop tiny dust; press the N95 nose clip tight.'
          : 'Keep a spare mask in your bag if you travel through heavy traffic.',
    },
    {
      id: 'kids',
      label: 'Kids Outdoor Play?',
      status: data.aqi <= 70 ? 'safe' : data.aqi <= 130 ? 'caution' : 'avoid',
      verdict:
        data.aqi <= 70
          ? 'Safe for playground time'
          : data.aqi <= 130
            ? 'Keep it to 20–30 mins in the afternoon'
            : 'Keep play indoors today',
      tip:
        data.aqi > 130
          ? 'Kids breathe faster than adults, so they take in more dirty air.'
          : 'Give kids plenty of water after playing outside.',
    },
  ]

  const activeCheck = quickChecks.find((c) => c.id === selectedCheck) || quickChecks[0]
  const gaugePercent = Math.min(100, Math.max(4, Math.round((data.aqi / 400) * 100)))

  return (
    <section className="relative pb-6 border-b border-slate-200/90 space-y-5">
      {/* Top Location & Live Status Strip (Directly on Dashboard Canvas) */}
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div className="flex flex-wrap items-center gap-3">
          <span className="text-3xl">{data.location.flag}</span>
          <div>
            <div className="flex flex-wrap items-center gap-2.5">
              <h1 className="text-2xl sm:text-4xl font-black text-slate-900 tracking-tight">
                {data.location.name}
              </h1>
              <CategoryBadge category={data.category} />
            </div>
            <p className="text-xs text-slate-500 font-medium mt-0.5">
              {data.location.region}, {data.location.country} • Live local air check
            </p>
          </div>
        </div>

        {/* Live Timestamp + Check My Live Location Button */}
        <div className="flex flex-wrap items-center gap-2.5 text-xs text-slate-600 font-medium">
          {onSelectLocation && (
            <button
              type="button"
              onClick={handleCheckLiveLocation}
              disabled={isDetectingGps}
              className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-full bg-cyan-50 hover:bg-cyan-100 border border-cyan-200 text-cyan-800 text-xs font-bold transition-all cursor-pointer disabled:opacity-60"
            >
              {isDetectingGps ? (
                <Loader2 className="w-3.5 h-3.5 animate-spin text-cyan-600" />
              ) : (
                <MapPin className="w-3.5 h-3.5 text-cyan-600" />
              )}
              <span>{isDetectingGps ? 'Detecting Live GPS...' : 'Check My Live Location'}</span>
            </button>
          )}
          <div className="flex items-center gap-1.5">
            <span className="relative flex h-2 w-2">
              <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-emerald-400 opacity-75" />
              <span className="relative inline-flex rounded-full h-2 w-2 bg-emerald-500" />
            </span>
            <Clock className="w-3.5 h-3.5 text-emerald-600" />
            <span>Updated {new Date(data.timestamp).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}</span>
          </div>
        </div>
      </div>

      {gpsError && (
        <div role="alert" className="text-xs text-rose-700 bg-rose-50 border border-rose-200 rounded-xl px-3 py-2">
          {gpsError}
        </div>
      )}

      {/* Main Direct AQI + Family Meaning + Quick Action Grid (No Nested Boxes) */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
        {/* Left: Direct Giant AQI Score & WHO Spectrum Bar */}
        <div className="lg:col-span-5 space-y-3">
          <div className="flex items-baseline gap-5">
            <div>
              <span className="text-[11px] font-bold uppercase tracking-wider text-slate-500 block mb-0.5">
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
            </div>

            <div className="border-l-2 border-slate-200 pl-4 py-1">
              <span className="text-[10px] uppercase font-bold text-slate-400 block">Safe Limit</span>
              <div className="text-2xl sm:text-3xl font-black text-rose-600 leading-tight">
                {whoRatio}x
              </div>
              <span className="text-[11px] text-slate-500 font-medium">higher than safe</span>
            </div>
          </div>

          <div className="flex items-center gap-2 text-xs text-slate-600 font-medium">
            <span>Tiny Dust (PM2.5):</span>
            <strong className="text-slate-900">{data.pm25} µg/m³</strong>
            <span className="text-slate-300">•</span>
            <span className="text-slate-500">Safe Limit: 15 µg/m³</span>
          </div>

          {/* Interactive Spectrum Bar */}
          <div className="space-y-1 pt-0.5">
            <div className="relative h-2.5 w-full rounded-full bg-gradient-to-r from-emerald-400 via-amber-400 via-orange-500 to-rose-600 overflow-visible">
              <div
                className="absolute top-1/2 -translate-y-1/2 -translate-x-1/2 w-4 h-4 rounded-full bg-white border-2 border-slate-900 shadow-md transition-all duration-500"
                style={{ left: `${gaugePercent}%` }}
                title={`Current AQI: ${data.aqi}`}
              />
            </div>
            <div className="flex justify-between text-[10px] font-semibold text-slate-400">
              <span>0 Good</span>
              <span>100 Moderate</span>
              <span>200 Very Unhealthy</span>
              <span>400+ Hazardous</span>
            </div>
          </div>
        </div>

        {/* Right: Plain Meaning + Interactive Decision Strip + Action Buttons */}
        <div className="lg:col-span-7 space-y-4">
          <div className="space-y-1.5">
            <div className="flex items-center gap-2 text-xs font-bold uppercase tracking-wider text-cyan-700">
              <ShieldAlert className="w-4 h-4 text-cyan-600" />
              <span>What this means for your family right now</span>
            </div>
            <p className="text-base sm:text-lg text-slate-800 font-semibold leading-snug">
              {plainMeaning}
            </p>
          </div>

          {/* Interactive Instant Decision Checker */}
          <div className="space-y-2">
            <div className="flex flex-wrap gap-1.5">
              {quickChecks.map((check) => {
                const isSelected = check.id === selectedCheck
                return (
                  <button
                    key={check.id}
                    type="button"
                    onClick={() => setSelectedCheck(check.id)}
                    className={`px-3 py-1.5 rounded-full text-xs font-bold transition-all cursor-pointer border ${
                      isSelected
                        ? 'bg-slate-900 text-white border-slate-900 shadow-xs'
                        : 'bg-white text-slate-700 border-slate-200 hover:border-cyan-400 hover:text-cyan-700'
                    }`}
                  >
                    {check.label}
                  </button>
                )
              })}
            </div>

            <div
              className={`flex items-start gap-2.5 p-3 rounded-xl border text-xs transition-all ${
                activeCheck.status === 'safe'
                  ? 'bg-emerald-50/90 border-emerald-200 text-emerald-900'
                  : activeCheck.status === 'caution'
                    ? 'bg-amber-50/90 border-amber-200 text-amber-900'
                    : 'bg-rose-50/90 border-rose-200 text-rose-900'
              }`}
            >
              {activeCheck.status === 'safe' ? (
                <CheckCircle2 className="w-4 h-4 text-emerald-600 shrink-0 mt-0.5" />
              ) : activeCheck.status === 'caution' ? (
                <AlertTriangle className="w-4 h-4 text-amber-600 shrink-0 mt-0.5" />
              ) : (
                <XCircle className="w-4 h-4 text-rose-600 shrink-0 mt-0.5" />
              )}
              <div>
                <div className="font-bold">{activeCheck.verdict}</div>
                <div className="opacity-85 mt-0.5">{activeCheck.tip}</div>
              </div>
            </div>
          </div>

          {/* Quick Action Buttons */}
          <div className="flex flex-wrap items-center gap-2">
            <button
              onClick={() => onNavigateTab('routine')}
              className="inline-flex items-center justify-center gap-1.5 px-4 py-2 rounded-xl bg-gradient-to-r from-cyan-600 to-blue-600 hover:from-cyan-500 hover:to-blue-500 text-white text-xs font-bold shadow-sm shadow-blue-500/20 active:scale-98 transition-all cursor-pointer"
            >
              <span>View Family Routine</span>
              <ArrowRight className="w-3.5 h-3.5" />
            </button>
            <button
              onClick={() => onNavigateTab('iaq-lab')}
              className="inline-flex items-center justify-center gap-1.5 px-3.5 py-2 rounded-xl bg-white hover:bg-slate-100 text-slate-700 border border-slate-200 text-xs font-semibold active:scale-98 transition-all cursor-pointer"
            >
              <span>Clean Indoor Air</span>
            </button>
            <button
              onClick={() => onNavigateTab('action-plan')}
              className="inline-flex items-center justify-center gap-1.5 px-3.5 py-2 rounded-xl bg-indigo-50 hover:bg-indigo-100 text-indigo-700 border border-indigo-200 text-xs font-semibold active:scale-98 transition-all cursor-pointer"
            >
              <Calendar className="w-3.5 h-3.5" />
              <span>Sync Calendar Alarms</span>
            </button>
          </div>
        </div>
      </div>

      {/* Inline Weather & Guideline Strip */}
      <div className="flex flex-wrap items-center gap-3 sm:gap-5 text-xs text-slate-600 pt-1">
        <div className="flex items-center gap-1.5 font-semibold text-slate-700">
          <Thermometer className="w-3.5 h-3.5 text-cyan-600" />
          <span>{data.temperature}°C Temperature</span>
        </div>
        <div className="flex items-center gap-1.5 font-semibold text-slate-700">
          <Droplets className="w-3.5 h-3.5 text-blue-600" />
          <span>{data.humidity}% Humidity</span>
        </div>
        <div className="flex items-center gap-1.5 font-semibold text-slate-700">
          <Wind className="w-3.5 h-3.5 text-indigo-600" />
          <span>{data.windSpeed} km/h Wind Speed</span>
        </div>
        <div className="flex items-center gap-1.5 text-slate-500 text-[11px] sm:ml-auto">
          <Info className="w-3.5 h-3.5 text-amber-500 shrink-0" />
          <span>Safe daily dust limit: 15 µg/m³</span>
        </div>
      </div>
    </section>
  )
}
