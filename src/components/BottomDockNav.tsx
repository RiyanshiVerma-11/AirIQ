import React from 'react'
import { Wind, Clock, ShieldCheck, Sparkles, Flame, Users, ClipboardCheck } from 'lucide-react'
import type { AirQualityData } from '../types'

interface BottomDockNavProps {
  activeTab: string
  onSelectTab: (tabId: string) => void
  airQualityData?: AirQualityData | null
}

interface DockItem {
  id: string
  label: string
  icon: React.ComponentType<{ className?: string }>
  isCenterpiece?: boolean
  activeColor: string
}

export const BottomDockNav: React.FC<BottomDockNavProps> = ({
  activeTab,
  onSelectTab,
}) => {
  const dockItems: DockItem[] = [
    {
      id: 'dashboard',
      label: 'Radar',
      icon: Wind,
      activeColor: 'text-sky-600',
    },
    {
      id: 'routine',
      label: 'Routine',
      icon: Clock,
      activeColor: 'text-emerald-600',
    },
    {
      id: 'iaq-lab',
      label: 'IAQ Lab',
      icon: ShieldCheck,
      activeColor: 'text-violet-600',
    },
    {
      id: 'aura-ai',
      label: 'Aura AI',
      icon: Sparkles,
      isCenterpiece: true,
      activeColor: 'text-white',
    },
    {
      id: 'swaps',
      label: 'Swaps',
      icon: Flame,
      activeColor: 'text-amber-600',
    },
    {
      id: 'community',
      label: 'Watch',
      icon: Users,
      activeColor: 'text-rose-600',
    },
    {
      id: 'action-plan',
      label: 'Plan',
      icon: ClipboardCheck,
      activeColor: 'text-teal-600',
    },
  ]

  return (
    <nav
      aria-label="Mobile Bottom Navigation Bar"
      className="fixed bottom-0 left-0 right-0 z-50 md:hidden bg-white/95 backdrop-blur-xl border-t border-slate-200/90 shadow-[0_-4px_24px_rgba(0,0,0,0.06)] px-1.5 pt-1 pb-safe select-none"
    >
      <div className="flex items-center justify-around max-w-md mx-auto relative">
        {dockItems.map((item) => {
          const Icon = item.icon
          const isActive = activeTab === item.id

          if (item.isCenterpiece) {
            return (
              <button
                key={item.id}
                type="button"
                onClick={() => onSelectTab(item.id)}
                className="relative -top-3 flex flex-col items-center group cursor-pointer focus:outline-none"
                aria-label={item.label}
                aria-current={isActive ? 'page' : undefined}
              >
                <div
                  className={`w-11 h-11 rounded-2xl flex items-center justify-center transition-all duration-200 shadow-md ${
                    isActive
                      ? 'bg-gradient-to-tr from-cyan-500 via-blue-600 to-indigo-600 text-white scale-110 shadow-blue-500/30 ring-2 ring-white'
                      : 'bg-gradient-to-tr from-cyan-600 to-indigo-600 text-white shadow-blue-600/20 group-hover:scale-105'
                  }`}
                >
                  <Sparkles className="w-5 h-5 animate-pulse" />
                </div>
                <span className="text-[10px] font-black text-indigo-700 mt-1">
                  {item.label}
                </span>
              </button>
            )
          }

          return (
            <button
              key={item.id}
              type="button"
              onClick={() => onSelectTab(item.id)}
              aria-current={isActive ? 'page' : undefined}
              className={`flex-1 py-1.5 flex flex-col items-center justify-center transition-all cursor-pointer rounded-xl ${
                isActive ? 'text-slate-900' : 'text-slate-600 hover:text-slate-700'
              }`}
            >
              <div
                className={`p-1 rounded-lg transition-colors ${
                  isActive ? 'bg-slate-100' : 'bg-transparent'
                }`}
              >
                <Icon
                  className={`w-4 h-4 transition-transform ${
                    isActive ? `${item.activeColor} scale-110` : 'text-slate-600'
                  }`}
                />
              </div>
              <span
                className={`text-[9px] tracking-tight leading-tight mt-0.5 font-medium ${
                  isActive ? `${item.activeColor} font-bold` : 'text-slate-600'
                }`}
              >
                {item.label}
              </span>
            </button>
          )
        })}
      </div>
    </nav>
  )
}
