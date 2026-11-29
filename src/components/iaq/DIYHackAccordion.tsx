import React from 'react'
import { ChevronDown, ChevronUp, Shield, CheckCircle2 } from 'lucide-react'
import type { DIYHackGuide } from '../../constants/hacks'

interface DIYHackAccordionProps {
  hack: DIYHackGuide
  isExpanded: boolean
  onToggle: () => void
}

export const DIYHackAccordion: React.FC<DIYHackAccordionProps> = ({
  hack,
  isExpanded,
  onToggle,
}) => {
  return (
    <div className="rounded-2xl border border-slate-200 bg-white shadow-sm overflow-hidden transition-all">
      <button
        type="button"
        onClick={onToggle}
        className="w-full p-5 text-left flex items-start sm:items-center justify-between gap-4 hover:bg-slate-50 transition-colors cursor-pointer"
      >
        <div className="space-y-1">
          <div className="flex flex-wrap items-center gap-2">
            <span className="px-2 py-0.5 text-[10px] font-bold rounded uppercase bg-cyan-50 text-cyan-700 border border-cyan-200">
              {hack.tag}
            </span>
            <h3 className="text-base font-bold text-slate-900">{hack.title}</h3>
            <span className="text-xs text-emerald-700 font-semibold">
              ~${hack.estimatedCostUsd} Build
            </span>
          </div>
          <p className="text-xs text-slate-500">{hack.subtitle}</p>
        </div>

        <div className="flex items-center gap-2 shrink-0">
          <span className="hidden sm:inline-block text-xs font-mono text-cyan-700 font-semibold">
            {hack.effectivenessRating}
          </span>
          {isExpanded ? (
            <ChevronUp className="w-5 h-5 text-slate-400" />
          ) : (
            <ChevronDown className="w-5 h-5 text-slate-400" />
          )}
        </div>
      </button>

      {isExpanded && (
        <div className="p-5 pt-4 border-t border-slate-200 space-y-4 text-xs sm:text-sm animate-in fade-in duration-200">
          {/* Scientific Mechanism */}
          <div className="p-3.5 rounded-xl bg-indigo-50 border border-indigo-200 space-y-1">
            <span className="text-xs font-bold text-indigo-800 flex items-center gap-1.5">
              <Shield className="w-3.5 h-3.5" />
              The Aerosol Physics Mechanism:
            </span>
            <p className="text-slate-700 leading-relaxed text-xs">{hack.scientificMechanism}</p>
          </div>

          {/* Materials List */}
          <div className="space-y-2">
            <span className="font-bold text-slate-900 text-xs block">Required Materials:</span>
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-2 text-xs">
              {hack.materialsNeeded.map((mat, i) => (
                <div
                  key={i}
                  className="flex items-center gap-2 p-2.5 rounded-lg bg-slate-50 border border-slate-200 text-slate-700"
                >
                  <CheckCircle2 className="w-3.5 h-3.5 text-cyan-600 shrink-0" />
                  <span>{mat}</span>
                </div>
              ))}
            </div>
          </div>

          {/* Step by Step Instructions */}
          <div className="space-y-2">
            <span className="font-bold text-slate-900 text-xs block">Step-by-Step Execution:</span>
            <ol className="space-y-2 text-xs">
              {hack.stepByStepInstructions.map((step, idx) => (
                <li
                  key={idx}
                  className="flex items-start gap-2.5 p-2.5 rounded-xl bg-slate-50 border border-slate-200 text-slate-700 leading-relaxed"
                >
                  <span className="flex items-center justify-center w-5 h-5 rounded-full bg-cyan-600 text-white font-bold text-[10px] shrink-0 mt-0.5">
                    {idx + 1}
                  </span>
                  <span>{step}</span>
                </li>
              ))}
            </ol>
          </div>

          {/* Pro Tips & What to Avoid */}
          <div className="grid grid-cols-1 md:grid-cols-2 gap-3 text-xs pt-2">
            <div className="p-3 rounded-xl bg-emerald-50 border border-emerald-200 space-y-1">
              <span className="font-bold text-emerald-800 block">💡 Pro Tips:</span>
              <ul className="list-disc list-inside space-y-1 text-slate-700">
                {hack.proTips.map((tip, i) => (
                  <li key={i}>{tip}</li>
                ))}
              </ul>
            </div>

            <div className="p-3 rounded-xl bg-rose-50 border border-rose-200 space-y-1">
              <span className="font-bold text-rose-800 block">⚠️ What to Avoid:</span>
              <ul className="list-disc list-inside space-y-1 text-slate-700">
                {hack.whatToAvoid.map((avoid, i) => (
                  <li key={i}>{avoid}</li>
                ))}
              </ul>
            </div>
          </div>
        </div>
      )}
    </div>
  )
}
