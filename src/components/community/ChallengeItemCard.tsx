import React from 'react'
import { Train, Leaf, Wind } from 'lucide-react'
import type { CommunityChallenge } from '../../types'

interface ChallengeItemCardProps {
  challenge: CommunityChallenge
  onToggle: (id: string) => void
}

export const ChallengeItemCard: React.FC<ChallengeItemCardProps> = ({
  challenge: c,
  onToggle,
}) => {
  const pct = Math.min(100, Math.round((c.currentAvertedPM25Kg / c.targetAvertedPM25Kg) * 100))

  return (
    <div className="p-4 rounded-2xl border border-slate-200 bg-white shadow-sm flex flex-col justify-between space-y-3 hover:border-slate-300 transition-all">
      <div className="space-y-1.5">
        <div className="flex items-center justify-between">
          <span className="p-1.5 rounded-lg bg-cyan-50 text-cyan-700 border border-cyan-200">
            {c.icon === 'Train' ? (
              <Train className="w-4 h-4" />
            ) : c.icon === 'Leaf' ? (
              <Leaf className="w-4 h-4" />
            ) : (
              <Wind className="w-4 h-4" />
            )}
          </span>
          <span className="text-[10px] font-mono text-slate-500">
            {c.daysLeft} days left
          </span>
        </div>

        <h3 className="text-sm font-bold text-slate-900">{c.title}</h3>
        <p className="text-xs text-slate-600 leading-snug">{c.description}</p>
      </div>

      <div className="space-y-2 pt-2 border-t border-slate-200 text-xs">
        <div className="flex justify-between font-semibold text-[11px]">
          <span className="text-slate-500">Progress:</span>
          <span className="text-cyan-700 font-bold">
            {c.currentAvertedPM25Kg} / {c.targetAvertedPM25Kg} kg ({pct}%)
          </span>
        </div>

        <div className="w-full h-1.5 rounded-full bg-slate-200 overflow-hidden">
          <div
            className="h-full bg-gradient-to-r from-cyan-500 to-emerald-500 rounded-full transition-all duration-500"
            style={{ width: `${pct}%` }}
          />
        </div>

        <div className="flex items-center justify-between pt-0.5">
          <span className="text-[10px] text-slate-500">
            <strong className="text-slate-800">{c.participantsCount.toLocaleString()}</strong> neighbors joined
          </span>
          <button
            onClick={() => onToggle(c.id)}
            className={`px-3 py-1 rounded-lg text-[11px] font-bold transition-all cursor-pointer ${c.joined
                ? 'bg-emerald-50 text-emerald-700 border border-emerald-200'
                : 'bg-cyan-600 hover:bg-cyan-500 text-white shadow-sm'
              }`}
          >
            {c.joined ? 'Joined ✓' : 'Join Pledge'}
          </button>
        </div>
      </div>
    </div>
  )
}
