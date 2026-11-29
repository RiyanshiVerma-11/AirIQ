import React from 'react'
import { ShieldAlert, Activity, Heart, Stethoscope, Sparkles, Lock, Check } from 'lucide-react'
import type { HealthFlags } from '../../types/onboarding'

interface StepHealthProps {
  health: HealthFlags
  onChangeHealth: (health: HealthFlags) => void
}

export const StepHealth: React.FC<StepHealthProps> = ({ health, onChangeHealth }) => {
  const toggleFlag = (flag: keyof HealthFlags) => {
    onChangeHealth({
      ...health,
      [flag]: !health[flag],
    })
  }

  const healthConditions: {
    key: keyof HealthFlags
    title: string
    icon: React.ComponentType<{ className?: string }>
    color: string
    example: string
    scienceWhy: string
  }[] = [
    {
      key: 'hasAsthmaOrCOPD',
      title: 'Asthma, Wheezing, or COPD',
      icon: Activity,
      color: 'text-rose-600 bg-rose-50 border-rose-200',
      example: 'Example: Daily inhaler use, nighttime coughing or shortness of breath on smoggy winter evenings.',
      scienceWhy: 'PM2.5 particles <2.5µm bypass upper nasal filters and penetrate into bronchioles, triggering rapid spasms.',
    },
    {
      key: 'hasHeartCondition',
      title: 'Cardiovascular / Heart History',
      icon: Heart,
      color: 'text-amber-600 bg-amber-50 border-amber-200',
      example: 'Example: Hypertension, prior stent/bypass, or palpitations during cold morning walks.',
      scienceWhy: 'Nocturnal thermal inversions cause cold morning vasoconstriction; ultrafine particulates trigger systemic vascular inflammation.',
    },
    {
      key: 'isPregnant',
      title: 'Pregnancy / Expecting Mother',
      icon: Stethoscope,
      color: 'text-purple-600 bg-purple-50 border-purple-200',
      example: 'Example: 1st, 2nd, or 3rd trimester expecting mother in the household.',
      scienceWhy: 'Ultrafine combustion nanoparticles cross maternal-fetal placental barriers. Strict indoor CADR protection is prioritized.',
    },
    {
      key: 'hasAllergies',
      title: 'Dust, PM2.5, or Pollen Allergy',
      icon: Sparkles,
      color: 'text-cyan-600 bg-cyan-50 border-cyan-200',
      example: 'Example: Morning sneezing attacks, itchy burning eyes, dry throat irritation in winter haze.',
      scienceWhy: 'Aerosolized sulfate and polycyclic aromatic hydrocarbons trigger histamine cascades in mucous membranes.',
    },
  ]

  return (
    <div className="space-y-6 animate-in fade-in duration-200">
      <div className="space-y-1">
        <div className="inline-flex items-center gap-1.5 px-2.5 py-0.5 rounded-full bg-cyan-50 border border-cyan-200 text-[11px] font-semibold text-cyan-700">
          <ShieldAlert className="w-3.5 h-3.5 text-cyan-600" />
          <span>Step 3: Clinical & Respiratory Sensitivities</span>
        </div>
        <h2 className="text-xl sm:text-2xl font-black text-slate-900">Any sensitive health conditions?</h2>
        <p className="text-xs text-slate-500 leading-relaxed">
          Select any conditions present in your household. AirIQ will automatically lower alert thresholds and schedule precautionary medication reminders.
        </p>
      </div>

      {/* Condition Cards with Concrete Examples */}
      <div className="space-y-3">
        {healthConditions.map((cond) => {
          const Icon = cond.icon
          const isSelected = !!health[cond.key]

          return (
            <button
              key={cond.key}
              type="button"
              onClick={() => toggleFlag(cond.key)}
              className={`w-full p-4 rounded-2xl border text-left transition-all cursor-pointer flex items-start justify-between gap-3 ${
                isSelected
                  ? 'bg-cyan-50/60 border-cyan-500 shadow-sm ring-1 ring-cyan-500/20'
                  : 'bg-slate-50/70 border-slate-200 hover:bg-slate-100/80 hover:border-slate-300'
              }`}
            >
              <div className="flex items-start gap-3">
                <div className={`w-9 h-9 rounded-xl border flex items-center justify-center shrink-0 ${cond.color}`}>
                  <Icon className="w-4 h-4" />
                </div>
                <div className="space-y-1">
                  <div className="text-xs font-bold text-slate-900 flex items-center gap-2">
                    <span>{cond.title}</span>
                    {isSelected && (
                      <span className="text-[10px] font-bold px-1.5 py-0.5 rounded bg-cyan-100 text-cyan-800">
                        Active Shield
                      </span>
                    )}
                  </div>
                  <div className="text-[11px] text-slate-600 leading-snug">
                    <span className="text-cyan-700 font-semibold">{cond.example.split(':')[0]}:</span>{' '}
                    {cond.example.split(':')[1]}
                  </div>
                  <div className="text-[10px] text-slate-500 italic">
                    {cond.scienceWhy}
                  </div>
                </div>
              </div>

              <div
                className={`w-6 h-6 rounded-lg border flex items-center justify-center shrink-0 transition-colors ${
                  isSelected
                    ? 'bg-cyan-600 border-cyan-500 text-white'
                    : 'border-slate-300 bg-white text-transparent'
                }`}
              >
                <Check className="w-3.5 h-3.5 stroke-[3]" />
              </div>
            </button>
          )
        })}
      </div>

      {/* Privacy Guarantee Note */}
      <div className="p-3.5 rounded-2xl bg-emerald-50 border border-emerald-200 flex items-center gap-2.5 text-xs text-emerald-800">
        <Lock className="w-4 h-4 text-emerald-600 shrink-0" />
        <span className="text-[11px] leading-snug">
          <strong>Zero Health Data Leakage:</strong> Your respiratory conditions are processed strictly within your local browser sandbox to adjust diurnal alert curves and are never sold or transmitted to third parties.
        </span>
      </div>
    </div>
  )
}
