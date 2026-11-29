import React from 'react'
import type { LucideIcon } from 'lucide-react'

interface MetricCardProps {
  label: string
  value: string | number
  unit?: string
  description?: string
  icon?: LucideIcon
  accentColor?: 'cyan' | 'emerald' | 'rose' | 'amber' | 'indigo' | 'blue'
  tag?: string
}

export const MetricCard: React.FC<MetricCardProps> = ({
  label,
  value,
  unit,
  description,
  icon: Icon,
  accentColor = 'cyan',
  tag,
}) => {
  const colorMap = {
    cyan: {
      border: 'border-cyan-200',
      bg: 'from-cyan-50/90 to-white',
      text: 'text-cyan-700',
      tagBg: 'bg-cyan-100 text-cyan-800',
    },
    emerald: {
      border: 'border-emerald-200',
      bg: 'from-emerald-50/90 to-white',
      text: 'text-emerald-700',
      tagBg: 'bg-emerald-100 text-emerald-800',
    },
    rose: {
      border: 'border-rose-200',
      bg: 'from-rose-50/90 to-white',
      text: 'text-rose-700',
      tagBg: 'bg-rose-100 text-rose-800',
    },
    amber: {
      border: 'border-amber-200',
      bg: 'from-amber-50/90 to-white',
      text: 'text-amber-700',
      tagBg: 'bg-amber-100 text-amber-800',
    },
    indigo: {
      border: 'border-indigo-200',
      bg: 'from-indigo-50/90 to-white',
      text: 'text-indigo-700',
      tagBg: 'bg-indigo-100 text-indigo-800',
    },
    blue: {
      border: 'border-blue-200',
      bg: 'from-blue-50/90 to-white',
      text: 'text-blue-700',
      tagBg: 'bg-blue-100 text-blue-800',
    },
  }

  const c = colorMap[accentColor]

  return (
    <div className={`p-4 rounded-xl border shadow-sm ${c.border} bg-gradient-to-br ${c.bg}`}>
      <div className="flex items-center justify-between mb-1">
        <span className={`text-[11px] font-bold uppercase tracking-wider ${c.text} flex items-center gap-1.5`}>
          {Icon && <Icon className="w-3.5 h-3.5" />}
          {label}
        </span>
        {tag && (
          <span className={`text-[10px] px-1.5 py-0.5 rounded font-mono ${c.tagBg}`}>
            {tag}
          </span>
        )}
      </div>

      <div className="flex items-baseline gap-1.5">
        <span className="text-2xl sm:text-3xl font-extrabold text-slate-900">{value}</span>
        {unit && <span className="text-xs font-semibold text-slate-500">{unit}</span>}
      </div>

      {description && (
        <span className="text-xs text-slate-600 mt-1 block leading-relaxed">{description}</span>
      )}
    </div>
  )
}
