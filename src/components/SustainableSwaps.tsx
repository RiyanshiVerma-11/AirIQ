import React, { useState } from 'react'
import { Flame, ShieldCheck } from 'lucide-react'
import type { HouseholdProfile } from '../types'
import { SUSTAINABLE_ALTERNATIVES } from '../constants/alternatives'
import { calculateHouseholdImpact } from '../services/alternativesEngineService'
import { HouseholdImpactGrid } from './swaps/HouseholdImpactGrid'
import { CustomHabitCalculator } from './swaps/CustomHabitCalculator'
import { CommunityScaleSlider } from './swaps/CommunityScaleSlider'
import { AlternativeCard } from './swaps/AlternativeCard'

interface SustainableSwapsProps {
  profile: HouseholdProfile
}

export const SustainableSwaps: React.FC<SustainableSwapsProps> = ({ profile }) => {
  const [selectedCategory, setSelectedCategory] = useState<string>('all')
  const [communityScale, setCommunityScale] = useState<number>(1000)

  const householdImpact = calculateHouseholdImpact(profile)

  const filteredAlternatives =
    selectedCategory === 'all'
      ? SUSTAINABLE_ALTERNATIVES
      : SUSTAINABLE_ALTERNATIVES.filter((a) => a.category === selectedCategory)

  // Community multiplier calculations (4 winter months)
  const communityPM25Kg = Math.round(
    (communityScale * (householdImpact.monthlyPM25AvertedG || 140) * 4) / 1000
  )
  const communityCO2Tons = Math.round(
    (communityScale * (householdImpact.monthlyCO2AvertedKg || 120) * 4) / 1000
  )
  const equivalentDieselCarsRemoved = Math.round(communityScale * 0.75)
  const estimatedERVisitsAvoided = Math.round(communityScale * 0.18)

  return (
    <div className="space-y-6 animate-in fade-in duration-200">
      {/* Open Modern Header */}
      <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4 border-b border-slate-200 pb-5">
        <div className="space-y-1 max-w-2xl">
          <div className="flex items-center gap-2">
            <Flame className="w-5 h-5 text-teal-600" />
            <h1 className="text-2xl sm:text-3xl font-black text-slate-900 tracking-tight">
              Sustainable Alternatives & Quantified Impact
            </h1>
          </div>
          <p className="text-xs sm:text-sm text-slate-600 leading-relaxed">
            Transform daily winter routines into clean-air choices with clear scientific explanations and quantified health & emission savings.
          </p>
        </div>
      </div>

      {/* Personalized Household Clean-Air Dashboard */}
      <HouseholdImpactGrid impact={householdImpact} />

      {/* Dynamic Custom Commute & Habit Calculator */}
      <CustomHabitCalculator />

      {/* Community Multiplier Simulator */}
      <CommunityScaleSlider
        scale={communityScale}
        onScaleChange={setCommunityScale}
        pm25Kg={communityPM25Kg}
        co2Tons={communityCO2Tons}
        dieselCarsRemoved={equivalentDieselCarsRemoved}
        erVisitsAvoided={estimatedERVisitsAvoided}
      />

      {/* Sustainable Alternatives Catalog */}
      <div className="space-y-3">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 text-xs">
          <h2 className="text-xs font-bold uppercase tracking-wider text-slate-600 flex items-center gap-1.5">
            <ShieldCheck className="w-3.5 h-3.5 text-teal-600" />
            <span>Curated Sustainable Alternatives Catalog</span>
          </h2>

          {/* Filter Pills */}
          <div className="flex items-center gap-1.5 overflow-x-auto pb-1 text-xs">
            {[
              { id: 'all', label: 'All' },
              { id: 'commute', label: 'Transit & Commute' },
              { id: 'cooking_heating', label: 'Heating & Cooking' },
              { id: 'waste_leaf', label: 'Anti-Leaf Burning' },
              { id: 'indoor_filtration', label: 'Indoor Sanctuaries' },
            ].map((cat) => (
              <button
                key={cat.id}
                onClick={() => setSelectedCategory(cat.id)}
                className={`px-3 py-1.5 rounded-lg font-medium whitespace-nowrap transition-all cursor-pointer text-xs ${
                  selectedCategory === cat.id
                    ? 'bg-teal-600 text-white shadow-sm'
                    : 'bg-white text-slate-600 hover:text-slate-900 border border-slate-200'
                }`}
              >
                {cat.label}
              </button>
            ))}
          </div>
        </div>

        <div className="grid grid-cols-1 gap-3">
          {filteredAlternatives.map((alt) => (
            <AlternativeCard key={alt.id} alt={alt} />
          ))}
        </div>
      </div>
    </div>
  )
}
