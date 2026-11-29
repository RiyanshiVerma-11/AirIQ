import React, { useState } from 'react'
import { ShieldCheck, HeartPulse, Clock, FlaskConical, LayoutGrid } from 'lucide-react'
import type { AirQualityData, HouseholdProfile, LocationData } from '../types'
import { AQIHeroCard } from './dashboard/AQIHeroCard'
import { PhysiologicalExposureCard } from './dashboard/PhysiologicalExposureCard'
import { DiurnalTimeline } from './dashboard/DiurnalTimeline'
import { PollutantBreakdownGrid } from './dashboard/PollutantBreakdownGrid'
import { PersonalizedFamilyCard } from './dashboard/PersonalizedFamilyCard'
import { QuickFamilyGuidance } from './dashboard/QuickFamilyGuidance'
import { useAuthContext } from '../contexts/useAuthContext'
import { getOnboardingProfile } from '../services/onboardingService'

interface AQIDashboardProps {
  data: AirQualityData
  onNavigateTab: (tabId: string) => void
  profile: HouseholdProfile
  onOpenSettings?: () => void
  onSelectLocation?: (loc: LocationData) => void
}

type DashboardLens = 'family' | 'forecast' | 'lungs' | 'pollutants' | 'all'

export const AQIDashboard: React.FC<AQIDashboardProps> = ({
  data,
  onNavigateTab,
  profile,
  onOpenSettings,
  onSelectLocation,
}) => {
  const { user } = useAuthContext()
  const onboarding = getOnboardingProfile()
  const [activeLens, setActiveLens] = useState<DashboardLens>('family')

  const lenses: {
    id: DashboardLens
    label: string
    icon: React.ComponentType<{ className?: string }>
  }[] = [
    { id: 'family', label: 'Family Advice', icon: ShieldCheck },
    { id: 'forecast', label: "Today's Air Hours", icon: Clock },
    { id: 'lungs', label: 'Health Impact', icon: HeartPulse },
    { id: 'pollutants', label: "What's in the Air", icon: FlaskConical },
    { id: 'all', label: 'Show All', icon: LayoutGrid },
  ]

  return (
    <div className="space-y-5 animate-in fade-in duration-200">
      {/* 1. Direct Open Hero Canvas (No Card Wrapper) */}
      <AQIHeroCard data={data} onNavigateTab={onNavigateTab} onSelectLocation={onSelectLocation} />

      {/* 2. Interactive Lens Switcher (Prevents Static Scroll Fatigue) */}
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div className="flex flex-wrap items-center gap-1.5">
          {lenses.map((lens) => {
            const Icon = lens.icon
            const isActive = activeLens === lens.id
            return (
              <button
                key={lens.id}
                type="button"
                onClick={() => setActiveLens(lens.id)}
                className={`inline-flex items-center gap-1.5 px-3.5 py-2 rounded-xl text-xs font-bold transition-all cursor-pointer border ${
                  isActive
                    ? 'bg-gradient-to-r from-cyan-600 to-blue-600 text-white border-transparent shadow-sm shadow-cyan-500/20'
                    : 'bg-white text-slate-600 border-slate-200 hover:border-cyan-300 hover:text-slate-900'
                }`}
              >
                <Icon className="w-3.5 h-3.5" />
                <span>{lens.label}</span>
              </button>
            )
          })}
        </div>
      </div>

      {/* 3. Dynamic Focused View */}
      {(activeLens === 'family' || activeLens === 'all') && (
        <div className="space-y-5 animate-in fade-in duration-150">
          <PersonalizedFamilyCard
            onboarding={onboarding}
            profile={profile}
            userName={user?.name || ''}
            onEditProfile={() => onOpenSettings?.()}
          />
          <QuickFamilyGuidance
            data={data}
            profile={profile}
            onboarding={onboarding}
            onNavigateTab={onNavigateTab}
          />
        </div>
      )}

      {(activeLens === 'lungs' || activeLens === 'all') && (
        <div className="animate-in fade-in duration-150">
          <PhysiologicalExposureCard data={data} />
        </div>
      )}

      {(activeLens === 'forecast' || activeLens === 'all') && (
        <div className="animate-in fade-in duration-150">
          <DiurnalTimeline hourlyForecast={data.hourlyForecast} />
        </div>
      )}

      {(activeLens === 'pollutants' || activeLens === 'all') && (
        <div className="animate-in fade-in duration-150">
          <PollutantBreakdownGrid data={data} />
        </div>
      )}
    </div>
  )
}
