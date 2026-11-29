import React from 'react'
import { ThumbsUp } from 'lucide-react'
import type { CommunityReport } from '../../types'

interface ReportItemCardProps {
  report: CommunityReport
  onUpvote: (id: string) => void
}

export const ReportItemCard: React.FC<ReportItemCardProps> = ({ report, onUpvote }) => {
  return (
    <div className="p-3.5 sm:p-4 rounded-2xl border border-slate-200 bg-white shadow-sm flex flex-col sm:flex-row sm:items-start justify-between gap-3 hover:border-slate-300 transition-all">
      <div className="space-y-1 max-w-2xl text-xs sm:text-sm">
        <div className="flex flex-wrap items-center gap-2">
          <span
            className={`px-2 py-0.5 text-[9px] font-bold rounded uppercase ${
              report.severity === 'critical'
                ? 'bg-rose-50 text-rose-700 border border-rose-200'
                : report.severity === 'high'
                ? 'bg-amber-50 text-amber-700 border border-amber-200'
                : 'bg-blue-50 text-blue-700 border border-blue-200'
            }`}
          >
            {report.severity}
          </span>

          <span className="font-bold text-slate-900 text-xs sm:text-sm">{report.locationNeighborhood}</span>
          <span className="text-slate-500 text-[11px]">({report.timestamp})</span>

          <span
            className={`px-2 py-0.5 text-[9px] font-semibold rounded-full ${
              report.status === 'mitigated'
                ? 'bg-emerald-50 text-emerald-700 border border-emerald-200'
                : report.status === 'investigating'
                ? 'bg-cyan-50 text-cyan-700 border border-cyan-200'
                : 'bg-slate-100 text-slate-600'
            }`}
          >
            Status: {report.status}
          </span>
        </div>

        <p className="text-slate-700 leading-snug text-xs">{report.description}</p>
        <div className="text-[10px] text-slate-500">Reported by: {report.reporterName}</div>
      </div>

      <div className="flex items-center sm:flex-col items-end gap-2 shrink-0">
        <button
          onClick={() => onUpvote(report.id)}
          className="flex items-center gap-1.5 px-2.5 py-1 rounded-lg bg-slate-50 hover:bg-cyan-50 text-slate-700 hover:text-cyan-800 border border-slate-200 hover:border-cyan-200 text-xs transition-colors cursor-pointer"
        >
          <ThumbsUp className="w-3.5 h-3.5 text-cyan-600" />
          <span>Confirm ({report.upvotes})</span>
        </button>
      </div>
    </div>
  )
}
