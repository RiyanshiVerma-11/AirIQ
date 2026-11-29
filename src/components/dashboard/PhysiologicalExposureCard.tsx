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
          <span>How Today&apos;s Air Affects Your Body</span>
        </h2>
        <span className="text-[11px] text-slate-400 font-medium">Based on a normal adult breathing outside</span>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-3 gap-6 pt-1">
        {/* 1. Cigarette Equivalence */}
        <div className="pl-4 border-l-4 border-rose-500 space-y-2">
          <div className="flex items-center justify-between">
            <span className="text-[11px] font-bold uppercase tracking-wider text-rose-600 flex items-center gap-1.5">
              <Cigarette className="w-3.5 h-3.5" />
              Daily Smoke Equivalent
            </span>
            <span className="text-[10px] text-rose-700 font-bold">
              Like Smoking
            </span>
          </div>

          <div className="flex items-baseline gap-2">
            <span className="text-4xl sm:text-5xl font-black text-rose-600">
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
            Breathing today's smog all day puts the same stress on your lungs as smoking{' '}
            <strong className="text-rose-700">{data.cigarettesEquivalent}</strong> cigarettes.
          </p>

          <p className="text-[11px] text-emerald-700 font-medium">
            💡 <strong>Indoors tip:</strong> Closing windows and running an air purifier drops this to <strong>&lt;1 cigarette</strong>.
          </p>
        </div>

        {/* 2. Deep Lung Retained Dust */}
        <div className="pl-4 border-l-4 border-indigo-500 space-y-2">
          <div className="flex items-center justify-between">
            <span className="text-[11px] font-bold uppercase tracking-wider text-indigo-600 flex items-center gap-1.5">
              <Shield className="w-3.5 h-3.5" />
              Dust You Breathe In
            </span>
            <span className="text-[10px] text-indigo-700 font-bold">
              Tiny Dust
            </span>
          </div>

          <div className="flex items-baseline gap-2">
            <span className="text-4xl sm:text-5xl font-black text-indigo-600">
              {data.lungParticulateRetentionMgPerDay} mg
            </span>
            <span className="text-xs text-slate-500 font-medium">dust / day</span>
          </div>

          <p className="text-xs text-slate-700 leading-snug">
            Tiny dust particles smaller than 2.5 microns slip past your nose and settle deep inside your lungs.
          </p>

          <p className="text-[11px] text-cyan-800 font-medium">
            🛡️ <strong>Mask tip:</strong> A well-fitted <strong>N95 mask</strong> blocks over 95% of this dust.
          </p>
        </div>

        {/* 3. Smog Trap & Inversion Ceiling */}
        <div className="pl-4 border-l-4 border-amber-500 space-y-2">
          <div className="flex items-center justify-between">
            <span className="text-[11px] font-bold uppercase tracking-wider text-amber-600 flex items-center gap-1.5">
              <Sun className="w-3.5 h-3.5" />
              Trapped Air Height
            </span>
            <span
              className={`text-[10px] font-bold uppercase ${
                data.inversionRisk === 'Extreme'
                  ? 'text-rose-700'
                  : data.inversionRisk === 'High'
                  ? 'text-amber-700'
                  : 'text-emerald-700'
              }`}
            >
              {data.inversionRisk === 'High' || data.inversionRisk === 'Extreme' ? 'Smog Trapped Low' : 'Clearing Up'}
            </span>
          </div>

          <div className="flex items-baseline gap-2">
            <span className="text-4xl sm:text-5xl font-black text-amber-600">
              {data.boundaryLayerHeightM}m
            </span>
            <span className="text-xs text-slate-500 font-medium">clean air ceiling</span>
          </div>

          <p className="text-xs text-slate-700 leading-snug">
            Cold air acts like a blanket over the city, trapping car smoke and dust close to street level.
          </p>

          <div className="text-[11px] text-amber-800 bg-amber-50/80 p-2 rounded-xl border border-amber-200/80">
            ☀️ <strong>Sunlight window:</strong> Around <strong>1:00 PM – 3:30 PM</strong>, heat expands the boundary layer, dispersing soot.
          </div>
        </div>
      </div>
    </div>
  )
}
