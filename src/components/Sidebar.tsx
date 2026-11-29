import React from 'react'
import {
  Wind,
  Clock,
  ShieldCheck,
  Flame,
  Sparkles,
  Users,
  ClipboardCheck,
  PanelLeftClose,
  PanelLeft,
  Key,
  Settings,
  MapPin,
  ChevronRight,
} from 'lucide-react'
import type { AirQualityData, LocationData } from '../types'
import { getCategoryBadgeColor } from '../services/airQualityService'

export interface SidebarProps {
  activeTab: string
  onSelectTab: (tabId: string) => void
  isCollapsed: boolean
  onToggleCollapse: () => void
  currentLocation: LocationData
  airQualityData: AirQualityData | null
  hasApiKey: boolean
  onOpenApiKeyModal: () => void
  onOpenSettingsModal: () => void
}

interface NavTabItem {
  id: string
  label: string
  subtitle: string
  icon: React.ComponentType<{ className?: string }>
  badge?: string
  color: {
    bg: string
    hoverBg: string
    text: string
    activeBg: string
    activeBorder: string
    activeText: string
    iconBg: string
  }
}

export const Sidebar: React.FC<SidebarProps> = ({
  activeTab,
  onSelectTab,
  isCollapsed,
  onToggleCollapse,
  currentLocation,
  airQualityData,
  hasApiKey,
  onOpenApiKeyModal,
  onOpenSettingsModal,
}) => {
  const badgeStyle = airQualityData ? getCategoryBadgeColor(airQualityData.category) : null

  const tabs: NavTabItem[] = [
    {
      id: 'dashboard',
      label: 'Smog Radar',
      subtitle: 'Real-time air sensors & atmosphere',
      icon: Wind,
      color: {
        bg: 'text-slate-600 hover:bg-sky-50/80 hover:text-sky-700',
        hoverBg: 'hover:bg-sky-50',
        text: 'text-sky-600',
        activeBg: 'bg-gradient-to-r from-sky-50 to-blue-50/80 text-sky-800 shadow-xs ring-1 ring-sky-200/80',
        activeBorder: 'border-sky-300',
        activeText: 'text-sky-900',
        iconBg: 'bg-sky-100/80 text-sky-600',
      },
    },
    {
      id: 'routine',
      label: 'Daily Routine',
      subtitle: 'Hour-by-hour lung shield',
      icon: Clock,
      color: {
        bg: 'text-slate-600 hover:bg-emerald-50/80 hover:text-emerald-700',
        hoverBg: 'hover:bg-emerald-50',
        text: 'text-emerald-600',
        activeBg: 'bg-gradient-to-r from-emerald-50 to-teal-50/80 text-emerald-800 shadow-xs ring-1 ring-emerald-200/80',
        activeBorder: 'border-emerald-300',
        activeText: 'text-emerald-900',
        iconBg: 'bg-emerald-100/80 text-emerald-600',
      },
    },
    {
      id: 'iaq-lab',
      label: 'IAQ Physics & Hacks',
      subtitle: 'Corsi-Rosenthal & room physics',
      icon: ShieldCheck,
      color: {
        bg: 'text-slate-600 hover:bg-violet-50/80 hover:text-violet-700',
        hoverBg: 'hover:bg-violet-50',
        text: 'text-violet-600',
        activeBg: 'bg-gradient-to-r from-violet-50 to-purple-50/80 text-violet-800 shadow-xs ring-1 ring-violet-200/80',
        activeBorder: 'border-violet-300',
        activeText: 'text-violet-900',
        iconBg: 'bg-violet-100/80 text-violet-600',
      },
    },
    {
      id: 'swaps',
      label: 'Sustainable Swaps',
      subtitle: 'Quantified personal emissions cut',
      icon: Flame,
      color: {
        bg: 'text-slate-600 hover:bg-amber-50/80 hover:text-amber-700',
        hoverBg: 'hover:bg-amber-50',
        text: 'text-amber-600',
        activeBg: 'bg-gradient-to-r from-amber-50 to-orange-50/80 text-amber-800 shadow-xs ring-1 ring-amber-200/80',
        activeBorder: 'border-amber-300',
        activeText: 'text-amber-900',
        iconBg: 'bg-amber-100/80 text-amber-600',
      },
    },
    {
      id: 'aura-ai',
      label: 'Aura GenAI',
      subtitle: 'Empathic clean living assistant',
      icon: Sparkles,
      badge: hasApiKey ? '2.0 Live' : 'AI Offline',
      color: {
        bg: 'text-slate-600 hover:bg-indigo-50/80 hover:text-indigo-700',
        hoverBg: 'hover:bg-indigo-50',
        text: 'text-indigo-600',
        activeBg: 'bg-gradient-to-r from-indigo-50 via-sky-50 to-blue-50 text-indigo-900 shadow-xs ring-1 ring-indigo-200/80',
        activeBorder: 'border-indigo-300',
        activeText: 'text-indigo-950',
        iconBg: 'bg-gradient-to-tr from-cyan-600 to-indigo-600 text-white shadow-xs',
      },
    },
    {
      id: 'community',
      label: 'Community Watch',
      subtitle: 'Crowdsourced smog incident reports',
      icon: Users,
      color: {
        bg: 'text-slate-600 hover:bg-rose-50/80 hover:text-rose-700',
        hoverBg: 'hover:bg-rose-50',
        text: 'text-rose-600',
        activeBg: 'bg-gradient-to-r from-rose-50 to-pink-50/80 text-rose-800 shadow-xs ring-1 ring-rose-200/80',
        activeBorder: 'border-rose-300',
        activeText: 'text-rose-900',
        iconBg: 'bg-rose-100/80 text-rose-600',
      },
    },
    {
      id: 'action-plan',
      label: 'Action Plan',
      subtitle: 'Printable emergency family protocol',
      icon: ClipboardCheck,
      color: {
        bg: 'text-slate-600 hover:bg-teal-50/80 hover:text-teal-700',
        hoverBg: 'hover:bg-teal-50',
        text: 'text-teal-600',
        activeBg: 'bg-gradient-to-r from-teal-50 to-emerald-50/80 text-teal-800 shadow-xs ring-1 ring-teal-200/80',
        activeBorder: 'border-teal-300',
        activeText: 'text-teal-900',
        iconBg: 'bg-teal-100/80 text-teal-600',
      },
    },
  ]

  return (
    <aside
      className={`hidden md:flex flex-col shrink-0 bg-white border-r border-slate-200/90 shadow-sm transition-all duration-300 ease-in-out select-none md:sticky md:top-0 md:h-screen md:overflow-hidden z-40 ${
        isCollapsed ? 'w-20' : 'w-72'
      }`}
      aria-label="Sidebar Navigation"
    >
      {/* Sidebar Header: Brand + Hide Toggle */}
      <div className="h-11 px-3 border-b border-slate-100 flex items-center justify-between">
        {!isCollapsed ? (
          <div className="flex items-center gap-2.5 overflow-hidden">
            <div className="w-9 h-9 rounded-xl bg-gradient-to-tr from-cyan-500 via-blue-600 to-indigo-600 flex items-center justify-center text-white shadow-md shadow-cyan-500/20 shrink-0">
              <Wind className="w-5 h-5" />
            </div>
            <div className="leading-tight">
              <div className="flex items-center gap-1.5">
                <span className="font-black text-slate-900 text-lg tracking-tight">AirIQ</span>
                <span className="px-1.5 py-0.2 text-[9px] font-bold rounded-full bg-cyan-100 text-cyan-800 border border-cyan-200 uppercase">
                  CleanAir
                </span>
              </div>
              <p className="text-[10px] text-slate-600 font-medium truncate">
                Urban Smog Intelligence
              </p>
            </div>
          </div>
        ) : (
          <div className="w-full flex justify-center">
            <div className="w-9 h-9 rounded-xl bg-gradient-to-tr from-cyan-500 via-blue-600 to-indigo-600 flex items-center justify-center text-white shadow-md shadow-cyan-500/20">
              <Wind className="w-5 h-5" />
            </div>
          </div>
        )}

        {/* Hide / Collapse Button */}
        <button
          onClick={onToggleCollapse}
          className={`p-1.5 rounded-lg text-slate-600 hover:text-slate-900 hover:bg-slate-100 transition-colors cursor-pointer ${
            isCollapsed ? 'hidden' : 'block'
          }`}
          title={isCollapsed ? 'Expand sidebar' : 'Hide sidebar'}
          aria-label={isCollapsed ? 'Expand sidebar' : 'Hide sidebar'}
        >
          <PanelLeftClose className="w-4 h-4" />
        </button>
      </div>

      {/* When Collapsed: Quick expand button on top of nav */}
      {isCollapsed && (
        <div className="pt-2 flex justify-center">
          <button
            onClick={onToggleCollapse}
            className="p-1.5 rounded-lg text-slate-600 hover:text-slate-900 hover:bg-slate-100 transition-colors cursor-pointer"
            title="Expand sidebar"
            aria-label="Expand sidebar"
          >
            <PanelLeft className="w-4 h-4" />
          </button>
        </div>
      )}

      {/* Navigation List */}
      <nav className="flex-1 overflow-y-auto px-3 py-2 space-y-1 scrollbar-thin">
        {!isCollapsed && (
          <div className="px-2 pb-1 text-[10px] uppercase font-bold tracking-wider text-slate-600">
            Navigation Menu
          </div>
        )}

        {tabs.map((tab) => {
          const Icon = tab.icon
          const isActive = activeTab === tab.id

          return (
            <button
              key={tab.id}
              type="button"
              onClick={() => onSelectTab(tab.id)}
              aria-current={isActive ? 'page' : undefined}
              className={`w-full flex items-center rounded-xl transition-all cursor-pointer group text-left ${
                isCollapsed
                  ? 'justify-center p-2 my-1'
                  : 'gap-3 px-3 py-2'
              } ${
                isActive
                  ? tab.color.activeBg
                  : tab.color.bg
              }`}
              title={isCollapsed ? `${tab.label} — ${tab.subtitle}` : undefined}
            >
              {/* Icon Container with vibrant tint */}
              <div
                className={`w-8 h-8 rounded-lg flex items-center justify-center shrink-0 transition-transform group-hover:scale-105 ${
                  isActive
                    ? tab.color.iconBg
                    : 'bg-slate-100 text-slate-600 group-hover:bg-white group-hover:shadow-xs'
                }`}
              >
                <Icon className="w-4 h-4" />
              </div>

              {/* Text Description (Expanded) */}
              {!isCollapsed && (
                <div className="flex-1 min-w-0">
                  <div className="flex items-center justify-between gap-1">
                    <span
                      className={`text-xs font-bold truncate ${
                        isActive ? tab.color.activeText : 'text-slate-700'
                      }`}
                    >
                      {tab.label}
                    </span>
                    {tab.badge && (
                      <span className="text-[9px] font-bold px-1.5 py-0.2 rounded-full bg-indigo-100 text-indigo-700 border border-indigo-200 shrink-0">
                        {tab.badge}
                      </span>
                    )}
                  </div>
                  <p className="text-[10px] text-slate-600 truncate mt-0.5">
                    {tab.subtitle}
                  </p>
                </div>
              )}

              {/* Active chevron indicator */}
              {!isCollapsed && isActive && (
                <ChevronRight className="w-3.5 h-3.5 text-slate-600 shrink-0" />
              )}
            </button>
          )
        })}
      </nav>

      {/* Sidebar Footer: Location Snapshot & Settings */}
      <div className="p-3 border-t border-slate-100 bg-slate-50/60 space-y-2">
        {!isCollapsed ? (
          <>
            {/* Location & AQI pill card */}
            <div className="p-2.5 rounded-xl bg-white border border-slate-200/80 shadow-2xs">
              <div className="flex items-center justify-between">
                <div className="flex items-center gap-1.5 text-slate-600 text-[11px] truncate">
                  <MapPin className="w-3.5 h-3.5 text-cyan-600 shrink-0" />
                  <span className="font-semibold truncate text-slate-800">{currentLocation.name}</span>
                </div>
                {airQualityData && badgeStyle && (
                  <span
                    className={`px-2 py-0.5 rounded-md text-[10px] font-black border ${badgeStyle.bg} ${badgeStyle.border} ${badgeStyle.text}`}
                  >
                    AQI {airQualityData.aqi}
                  </span>
                )}
              </div>
              <div className="text-[10px] text-slate-600 mt-1 truncate">
                {currentLocation.region}, {currentLocation.country}
              </div>
            </div>

            {/* Quick Actions Bar */}
            <div className="flex items-center justify-between gap-1 pt-1">
              <button
                onClick={onOpenApiKeyModal}
                className="flex-1 flex items-center justify-center gap-1.5 px-2.5 py-1.5 rounded-lg bg-white hover:bg-slate-100 border border-slate-200 text-slate-700 text-[11px] font-semibold transition-colors cursor-pointer"
                title="Gemini AI API Key"
              >
                <Key className="w-3.5 h-3.5 text-cyan-600" />
                <span>{hasApiKey ? 'Gemini Key' : 'Add API Key'}</span>
              </button>

              <button
                onClick={onOpenSettingsModal}
                className="p-1.5 rounded-lg bg-white hover:bg-slate-100 border border-slate-200 text-slate-600 hover:text-slate-900 transition-colors cursor-pointer"
                title="Settings & Profile"
                aria-label="Settings & Profile"
              >
                <Settings className="w-4 h-4" />
              </button>
            </div>
          </>
        ) : (
          <div className="flex flex-col items-center gap-2">
            <button
              onClick={onOpenApiKeyModal}
              className="p-2 rounded-lg bg-white hover:bg-slate-100 border border-slate-200 text-cyan-600 cursor-pointer shadow-2xs"
              title="Configure Gemini API Key"
              aria-label="Configure Gemini API Key"
            >
              <Key className="w-4 h-4" />
            </button>
            <button
              onClick={onOpenSettingsModal}
              className="p-2 rounded-lg bg-white hover:bg-slate-100 border border-slate-200 text-slate-600 hover:text-slate-900 cursor-pointer shadow-2xs"
              title="Settings"
              aria-label="Settings"
            >
              <Settings className="w-4 h-4" />
            </button>
          </div>
        )}
      </div>
    </aside>
  )
}
