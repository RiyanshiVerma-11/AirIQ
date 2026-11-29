import React from 'react'
import { CheckCircle2, XCircle, Wind, Sun, Car, ShieldAlert, ArrowUpRight } from 'lucide-react'
import type { AirQualityData, HouseholdProfile } from '../../types'
import type { OnboardingProfile } from '../../types/onboarding'

interface QuickFamilyGuidanceProps {
  data: AirQualityData
  profile: HouseholdProfile
  onboarding: OnboardingProfile
  onNavigateTab: (tabId: string) => void
}

export const QuickFamilyGuidance: React.FC<QuickFamilyGuidanceProps> = ({
  data,
  profile,
  onboarding,
  onNavigateTab,
}) => {
  const aqi = data.aqi
  const hasKids = profile.children > 0
  const hasAsthma = profile.hasAsthmaOrCOPD || onboarding.health.hasAsthmaOrCOPD

  // 1. Can kids play outside?
  const canKidsPlay = aqi <= 100
  const isMorningPeak = data.inversionRisk === 'High' || data.inversionRisk === 'Extreme'

  // 2. Can windows be opened?
  const optimalHour = data.hourlyForecast.find((h) => h.isOptimalVentilationWindow)
  const windowTime = optimalHour ? `${optimalHour.time}` : '1:00 PM – 3:30 PM'

  // 3. Mask
  const maskNeeded = aqi > 100

  // 4. Commute advice
  const commuteMode = onboarding.lifestyle.commuteMode || profile.commuteMode || 'car_diesel'
  const isCar = commuteMode.includes('car')
  const isTwoWheeler = commuteMode.includes('two_wheeler')

  return (
    <div className="space-y-3">
      <div className="flex items-center justify-between text-xs">
        <h2 className="text-xs font-bold uppercase tracking-wider text-slate-500 flex items-center gap-1.5">
          <ShieldAlert className="w-4 h-4 text-cyan-600" />
          <span>What Your Family Should Do Right Now</span>
        </h2>
        <button
          onClick={() => onNavigateTab('routine')}
          className="text-cyan-700 hover:text-cyan-800 font-semibold flex items-center gap-0.5 cursor-pointer text-[11px]"
        >
          <span>Full 24-Hour Routine</span>
          <ArrowUpRight className="w-3 h-3" />
        </button>
      </div>

      {/* Open 4-Column Action Strip with Left Accent Bars (No Card Boxes) */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-5 pt-1">
        {/* Action 1: Outdoor Play */}
        <div
          className={`pl-3.5 border-l-4 ${
            canKidsPlay ? 'border-emerald-500' : 'border-rose-500'
          }`}
        >
          <div className="flex items-center justify-between mb-1">
            <span className="text-[10px] font-bold uppercase tracking-wider text-slate-500">
              {hasKids ? 'Outdoor Play' : 'Outdoor Exercise'}
            </span>
            {canKidsPlay ? (
              <CheckCircle2 className="w-4 h-4 text-emerald-600" />
            ) : (
              <XCircle className="w-4 h-4 text-rose-600" />
            )}
          </div>
          <div className={`text-sm font-black ${canKidsPlay ? 'text-emerald-800' : 'text-rose-800'}`}>
            {canKidsPlay ? 'Safe Outdoors' : hasAsthma ? 'Keep Kids Indoors' : 'Avoid Workouts'}
          </div>
          <p className="text-[11px] text-slate-600 mt-1 leading-snug">
            {canKidsPlay
              ? 'Clean air window. Great for play and walks.'
              : isMorningPeak
              ? 'Cold air trapping soot. Keep windows & doors shut.'
              : 'High particulate smog. Postpone until afternoon.'}
          </p>
        </div>

        {/* Action 2: Window Ventilation */}
        <div className="pl-3.5 border-l-4 border-amber-500">
          <div className="flex items-center justify-between mb-1">
            <span className="text-[10px] font-bold uppercase tracking-wider text-slate-500">
              Fresh Air Windows
            </span>
            <Sun className="w-4 h-4 text-amber-600" />
          </div>
          <div className="text-sm font-black text-amber-900">
            {isMorningPeak ? 'Keep Windows Closed' : `Ventilate at ${windowTime.split('–')[0].trim()}`}
          </div>
          <p className="text-[11px] text-slate-600 mt-1 leading-snug">
            {isMorningPeak
              ? `Keep sealed now. Air out around ${windowTime} when sunlight warms the air.`
              : 'Open for 25–30 mins max to flush stuffy air without letting smog settle.'}
          </p>
        </div>

        {/* Action 3: Mask Outside */}
        <div className="pl-3.5 border-l-4 border-sky-500">
          <div className="flex items-center justify-between mb-1">
            <span className="text-[10px] font-bold uppercase tracking-wider text-slate-500">
              Stepping Outside
            </span>
            <Wind className="w-4 h-4 text-sky-600" />
          </div>
          <div className="text-sm font-black text-sky-900">
            {maskNeeded ? 'Wear Fitted N95' : 'No Mask Needed'}
          </div>
          <p className="text-[11px] text-slate-600 mt-1 leading-snug">
            {maskNeeded
              ? 'Ordinary cloth masks leak tiny dust. An N95 blocks over 95% of traffic smoke.'
              : 'Outside air is clean. Normal breathing outside is fine.'}
          </p>
        </div>

        {/* Action 4: Commute Advice */}
        <div className="pl-3.5 border-l-4 border-indigo-500">
          <div className="flex items-center justify-between mb-1">
            <span className="text-[10px] font-bold uppercase tracking-wider text-slate-500">
              Daily Travel
            </span>
            <Car className="w-4 h-4 text-indigo-600" />
          </div>
          <div className="text-sm font-black text-indigo-900">
            {isCar
              ? 'Keep Car Air Inside'
              : isTwoWheeler
              ? 'Scarf + N95 Mask'
              : 'Metro is Cleanest'}
          </div>
          <p className="text-[11px] text-slate-600 mt-1 leading-snug">
            {isCar
              ? 'Roll up windows and switch AC to Recirculate Air mode to block outside exhaust.'
              : isTwoWheeler
              ? 'Two-wheelers breathe 3.4x more traffic smoke. Keep nose & mouth fully covered.'
              : 'Metro trains filter indoor air, making them the cleanest way to travel.'}
          </p>
        </div>
      </div>
    </div>
  )
}
