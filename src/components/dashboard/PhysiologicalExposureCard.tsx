import React from 'react'
import { Cigarette, Shield, Sun } from 'lucide-react'
import type { AirQualityData } from '../../types'

interface PhysiologicalExposureCardProps {
  data: AirQualityData
}

export const PhysiologicalExposureCard: React.FC<PhysiologicalExposureCardProps> = ({ data }) => {
  return (
    <div className="space-y-3">
      <div className="flex items-center justify-between text-xs">
        <h2 className="text-xs font-bold uppercase tracking-wider text-slate-500 flex items-center gap-1.5">
          <Cigarette className="w-4 h-4 text-rose-600" />
          <span>Real-World Lung Impact & Atmospheric Trap</span>
        </h2>
        <span className="text-[11px] text-slate-400 font-medium">Physiological equivalent for an active adult</span>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-3 gap-3.5">
        {/* 1. Cigarette Equivalence */}
        <div className="p-4 rounded-2xl bg-white border border-rose-200/90 shadow-2xs space-y-2.5">
          <div className="flex items-center justify-between">
            <span className="text-[11px] font-bold uppercase tracking-wider text-rose-600 flex items-center gap-1.5">
              <Cigarette className="w-3.5 h-3.5" />
              Outdoor Smoke Stress
            </span>
            <span className="text-[10px] px-2 py-0.5 rounded-full bg-rose-50 text-rose-700 font-bold border border-rose-200">
              Toxic Equivalence
            </span>
          </div>

          <div className="flex items-baseline gap-2">
            <span className="text-3xl sm:text-4xl font-black text-rose-600">
              ~{data.cigarettesEquivalent}
            </span>
            <span className="text-xs text-slate-500 font-medium">cigarettes / day</span>
          </div>

          <div className="flex items-center gap-1 overflow-hidden opacity-90">
            {Array.from({ length: Math.min(8, Math.ceil(data.cigarettesEquivalent)) }).map((_, i) => (
              <span key={i} className="text-sm" title="Cigarette Equivalent">
                🚬
              </span>
            ))}
            {data.cigarettesEquivalent > 8 && (
              <span className="text-[11px] text-rose-600 font-bold ml-1">
                +{Math.round(data.cigarettesEquivalent - 8)} more
              </span>
            )}
          </div>

          <p className="text-xs text-slate-700 leading-snug">
            Breathing today's smog all day puts the same stress on your lungs as passively smoking{' '}
            <strong className="text-rose-700">{data.cigarettesEquivalent}</strong> cigarettes.
          </p>

          <div className="text-[11px] text-emerald-800 bg-emerald-50/80 p-2 rounded-xl border border-emerald-200/80">
            💡 <strong>Indoor sanctuary:</strong> With closed windows and an air purifier, this drops to <strong>&lt;1 cigarette</strong>.
          </div>
        </div>

        {/* 2. Deep Lung Retained Dust */}
        <div className="p-4 rounded-2xl bg-white border border-indigo-200/90 shadow-2xs space-y-2.5">
          <div className="flex items-center justify-between">
            <span className="text-[11px] font-bold uppercase tracking-wider text-indigo-600 flex items-center gap-1.5">
              <Shield className="w-3.5 h-3.5" />
              Lower Airway Inhalation
            </span>
            <span className="text-[10px] px-2 py-0.5 rounded-full bg-indigo-50 text-indigo-700 font-bold border border-indigo-200">
              Micro-Soot
            </span>
          </div>

          <div className="flex items-baseline gap-2">
            <span className="text-3xl sm:text-4xl font-black text-indigo-600">
              {data.lungParticulateRetentionMgPerDay} mg
            </span>
            <span className="text-xs text-slate-500 font-medium">toxic dust / day</span>
          </div>

          <p className="text-xs text-slate-700 leading-snug">
            Microscopic soot smaller than 2.5 micrometers deposits deep in alveolar gas-exchange tissues.
          </p>

          <div className="text-[11px] text-cyan-800 bg-cyan-50/80 p-2 rounded-xl border border-cyan-200/80">
            🛡️ <strong>Protection rule:</strong> Cloth masks do not filter fine soot. A fitted <strong>N95 mask</strong> blocks over 95% of inhaled particles.
          </div>
        </div>

        {/* 3. Smog Trap & Inversion Ceiling */}
        <div className="p-4 rounded-2xl bg-white border border-amber-200/90 shadow-2xs space-y-2.5">
          <div className="flex items-center justify-between">
            <span className="text-[11px] font-bold uppercase tracking-wider text-amber-600 flex items-center gap-1.5">
              <Sun className="w-3.5 h-3.5" />
              Atmospheric Lid
            </span>
            <span
              className={`text-[10px] px-2 py-0.5 rounded-full font-bold uppercase border ${
                data.inversionRisk === 'Extreme'
                  ? 'bg-rose-50 text-rose-700 border-rose-200'
                  : data.inversionRisk === 'High'
                  ? 'bg-amber-50 text-amber-800 border-amber-200'
                  : 'bg-emerald-50 text-emerald-700 border-emerald-200'
              }`}
            >
              {data.inversionRisk === 'High' || data.inversionRisk === 'Extreme' ? 'Morning Trap' : 'Clearing Up'}
            </span>
          </div>

          <div className="flex items-baseline gap-2">
            <span className="text-3xl sm:text-4xl font-black text-amber-600">
              {data.boundaryLayerHeightM}m
            </span>
            <span className="text-xs text-slate-500 font-medium">smog ceiling height</span>
          </div>

          <p className="text-xs text-slate-700 leading-snug">
            Cold night air creates a thermal inversion "lid" over the city, trapping exhaust smoke near street level.
          </p>

          <div className="text-[11px] text-amber-800 bg-amber-50/80 p-2 rounded-xl border border-amber-200/80">
            ☀️ <strong>Sunlight window:</strong> Around <strong>1:00 PM – 3:30 PM</strong>, heat expands the boundary layer, dispersing soot.
          </div>
        </div>
      </div>
    </div>
  )
}
