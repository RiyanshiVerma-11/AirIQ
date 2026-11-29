import React, { useState } from 'react'
import { AlertOctagon } from 'lucide-react'

interface EmergencyChecklistProps {
  items: string[]
}

export const EmergencyChecklist: React.FC<EmergencyChecklistProps> = ({ items }) => {
  const [checkedItems, setCheckedItems] = useState<Record<number, boolean>>({})

  const toggleCheck = (idx: number) => {
    setCheckedItems((prev) => ({ ...prev, [idx]: !prev[idx] }))
  }

  return (
    <div className="space-y-3 pt-2">
      <div className="flex items-center gap-2">
        <AlertOctagon className="w-4 h-4 text-rose-600" />
        <h2 className="text-xs font-bold uppercase tracking-wider text-slate-600">
          Family Smog Emergency Readiness Checklist (AQI &gt; 350)
        </h2>
      </div>

      <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
        {items.map((item, idx) => (
          <label
            key={idx}
            className={`flex items-start gap-3 p-3 rounded-xl border text-xs cursor-pointer transition-all shadow-xs ${
              checkedItems[idx]
                ? 'border-emerald-300 bg-emerald-50 text-slate-700'
                : 'border-slate-200 bg-white text-slate-700 hover:border-slate-300'
            }`}
          >
            <input
              type="checkbox"
              checked={!!checkedItems[idx]}
              onChange={() => toggleCheck(idx)}
              className="mt-0.5 rounded bg-white border-slate-300 text-emerald-600 focus:ring-0 cursor-pointer"
            />
            <span className={checkedItems[idx] ? 'line-through text-slate-400' : ''}>
              {item}
            </span>
          </label>
        ))}
      </div>
    </div>
  )
}
