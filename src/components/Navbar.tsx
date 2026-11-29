import React, { useState, useEffect, useRef } from 'react'
import {
  Wind,
  MapPin,
  Search,
  Loader2,
  Key,
  CheckCircle2,
  PanelLeftOpen,
} from 'lucide-react'
import type { AirQualityData, LocationData } from '../types'
import { PRESET_LOCATIONS } from '../constants/locations'
import { getCategoryBadgeColor } from '../services/airQualityService'
import { searchGlobalLocations, detectUserGeolocation } from '../services/geocodingService'
import { useAuthContext } from '../contexts/useAuthContext'
import { getErrorMessage } from '../utils/errorUtils'

interface NavbarProps {
  currentLocation: LocationData
  onSelectLocation: (loc: LocationData) => void
  airQualityData: AirQualityData | null
  activeTab: string
  onSelectTab: (tab: string) => void
  onOpenApiKeyModal: () => void
  onOpenSettingsModal: () => void
  hasApiKey: boolean
  isSidebarCollapsed?: boolean
  onToggleSidebar?: () => void
}

export const Navbar: React.FC<NavbarProps> = ({
  currentLocation,
  onSelectLocation,
  airQualityData,
  onOpenApiKeyModal,
  onOpenSettingsModal,
  hasApiKey,
  isSidebarCollapsed,
  onToggleSidebar,
}) => {
  const { user, isGuest } = useAuthContext()

  const [searchQuery, setSearchQuery] = useState('')
  const [searchResults, setSearchResults] = useState<LocationData[]>([])
  const [isSearching, setIsSearching] = useState(false)
  const [showSearchDropdown, setShowSearchDropdown] = useState(false)
  const [isDetectingGps, setIsDetectingGps] = useState(false)
  const [gpsError, setGpsError] = useState<string | null>(null)

  const desktopDropdownRef = useRef<HTMLDivElement>(null)
  const mobileDropdownRef = useRef<HTMLDivElement>(null)

  const badgeStyle = airQualityData
    ? getCategoryBadgeColor(airQualityData.category)
    : { bg: 'bg-slate-100', text: 'text-slate-600', border: 'border-slate-200', hex: '#64748b' }

  // Handle outside click to close search dropdown
  useEffect(() => {
    const handleClickOutside = (e: MouseEvent) => {
      const target = e.target as Node
      const insideDesktop = desktopDropdownRef.current?.contains(target) ?? false
      const insideMobile = mobileDropdownRef.current?.contains(target) ?? false
      if (!insideDesktop && !insideMobile) {
        setShowSearchDropdown(false)
      }
    }
    document.addEventListener('mousedown', handleClickOutside)
    return () => document.removeEventListener('mousedown', handleClickOutside)
  }, [])

  const handleSearchChange = (val: string) => {
    setSearchQuery(val)
    setShowSearchDropdown(true)
    if (!val.trim() || val.trim().length < 2) {
      setSearchResults([])
      setIsSearching(false)
    }
  }

  // Debounced search for global locations
  useEffect(() => {
    if (!searchQuery.trim() || searchQuery.trim().length < 2) {
      return
    }

    const timer = setTimeout(async () => {
      setIsSearching(true)
      try {
        const results = await searchGlobalLocations(searchQuery)
        setSearchResults(results)
      } finally {
        setIsSearching(false)
      }
    }, 300)

    return () => clearTimeout(timer)
  }, [searchQuery])

  const handleGpsDetect = async () => {
    setGpsError(null)
    setIsDetectingGps(true)
    try {
      const loc = await detectUserGeolocation()
      if (loc) {
        onSelectLocation(loc)
        setShowSearchDropdown(false)
        setSearchQuery('')
      }
    } catch (err: unknown) {
      setGpsError(getErrorMessage(err, 'Could not detect your live location. Please allow browser location access.'))
    } finally {
      setIsDetectingGps(false)
    }
  }

  const userInitials = (user?.name || 'G').slice(0, 2).toUpperCase()

  return (
    <header className="sticky top-0 z-30 bg-white/90 backdrop-blur-md border-b border-slate-200/80 shadow-2xs">
      <div className="w-full px-3 sm:px-5 lg:px-6">
        <div className="flex items-center justify-between h-11 gap-2.5">
          {/* Left: Sidebar Toggle (when collapsed) & Mobile Brand */}
          <div className="flex items-center gap-2">
            {/* Desktop Sidebar Toggle */}
            {onToggleSidebar && (
              <button
                onClick={onToggleSidebar}
                className="hidden md:flex p-1.5 rounded-lg text-slate-500 hover:text-slate-800 hover:bg-slate-100 transition-colors cursor-pointer"
                title={isSidebarCollapsed ? 'Show sidebar' : 'Hide sidebar'}
                aria-label={isSidebarCollapsed ? 'Show sidebar' : 'Hide sidebar'}
              >
                <PanelLeftOpen className="w-4 h-4 text-slate-600" />
              </button>
            )}

            {/* Mobile Brand Logo */}
            <div className="flex md:hidden items-center gap-1.5">
              <div className="w-7 h-7 rounded-lg bg-gradient-to-tr from-cyan-500 via-blue-600 to-indigo-600 flex items-center justify-center text-white shadow-sm">
                <Wind className="w-3.5 h-3.5" />
              </div>
              <span className="font-black text-slate-900 text-sm tracking-tight">AirIQ</span>
            </div>
          </div>

          {/* Center: Dynamic Global Search & Location Selector */}
          <div className="relative flex-1 max-w-md hidden md:flex items-center gap-2" ref={desktopDropdownRef}>
            <div className="w-full flex items-center gap-2 px-2.5 py-1 rounded-lg bg-slate-100/80 border border-slate-200 text-xs focus-within:border-cyan-500 focus-within:bg-white focus-within:ring-2 focus-within:ring-cyan-100 transition-all">
              <Search className="w-3.5 h-3.5 text-slate-400 shrink-0" />
              <input
                type="text"
                placeholder={`${currentLocation.name}... (Search any global city)`}
                value={searchQuery}
                onFocus={() => setShowSearchDropdown(true)}
                onChange={(e) => handleSearchChange(e.target.value)}
                className="bg-transparent text-slate-800 text-xs w-full focus:outline-none placeholder-slate-400"
              />
              {isSearching ? (
                <Loader2 className="w-3.5 h-3.5 text-cyan-600 animate-spin shrink-0" />
              ) : (
                <button
                  type="button"
                  onClick={handleGpsDetect}
                  disabled={isDetectingGps}
                  title="Detect my current location with GPS"
                  className="p-1 rounded text-slate-400 hover:text-cyan-600 cursor-pointer transition-colors shrink-0"
                >
                  <MapPin className={`w-3.5 h-3.5 ${isDetectingGps ? 'animate-bounce text-cyan-600' : ''}`} />
                </button>
              )}
            </div>

            {/* Dropdown Menu for Global Search Results & Presets (Desktop) */}
            {showSearchDropdown && (
              <div className="absolute top-11 left-0 w-80 rounded-2xl border border-slate-200 bg-white p-2 shadow-xl z-50 text-xs space-y-1 max-h-80 overflow-y-auto">
                <button
                  onClick={handleGpsDetect}
                  className="w-full flex items-center gap-2 p-2 rounded-xl bg-cyan-50 text-cyan-800 border border-cyan-200 hover:bg-cyan-100/70 text-left font-semibold cursor-pointer transition-colors"
                >
                  <MapPin className="w-4 h-4 text-cyan-600 shrink-0" />
                  <span>Use My Live GPS Geolocation</span>
                </button>
                {gpsError && (
                  <div role="alert" className="text-[11px] text-rose-700 bg-rose-50 border border-rose-200 rounded-lg px-2.5 py-1.5">
                    {gpsError}
                  </div>
                )}

                <div className="text-[10px] uppercase font-bold text-slate-400 px-2 pt-2">
                  {searchResults.length > 0 ? 'Search Results' : 'Major Global Smog Hotspots'}
                </div>

                {(searchResults.length > 0 ? searchResults : PRESET_LOCATIONS).map((loc) => (
                  <button
                    key={loc.id}
                    onClick={() => {
                      onSelectLocation(loc)
                      setShowSearchDropdown(false)
                      setSearchQuery('')
                    }}
                    className={`w-full flex items-center justify-between p-2 rounded-xl text-left transition-colors cursor-pointer ${
                      currentLocation.id === loc.id
                        ? 'bg-slate-100 text-slate-900 font-bold'
                        : 'text-slate-700 hover:bg-slate-50'
                    }`}
                  >
                    <div className="flex items-center gap-2">
                      <span className="text-base">{loc.flag}</span>
                      <div>
                        <div className="font-semibold text-slate-900">{loc.name}</div>
                        <div className="text-[10px] text-slate-400">{loc.region}, {loc.country}</div>
                      </div>
                    </div>
                    <span className="text-[10px] text-slate-400 font-mono">
                      {loc.latitude.toFixed(1)}°, {loc.longitude.toFixed(1)}°
                    </span>
                  </button>
                ))}
              </div>
            )}

            {/* Current AQI Badge */}
            {airQualityData && (
              <div
                className={`flex items-center gap-1.5 px-2.5 py-1 rounded-lg border ${badgeStyle.bg} ${badgeStyle.border} ${badgeStyle.text} text-[11px] font-bold shrink-0 shadow-2xs`}
              >
                <span className="inline-block w-1.5 h-1.5 rounded-full" style={{ backgroundColor: badgeStyle.hex }} />
                <span>AQI {airQualityData.aqi}</span>
                <span className="text-slate-400 font-normal">|</span>
                <span className="hidden lg:inline">{airQualityData.category}</span>
              </div>
            )}
          </div>

          {/* Mobile Location & AQI Trigger Pill */}
          <div className="flex md:hidden items-center gap-1.5" ref={mobileDropdownRef}>
            <button
              onClick={() => setShowSearchDropdown(!showSearchDropdown)}
              className="flex items-center gap-1 px-2 py-1 rounded-lg bg-slate-100 border border-slate-200 text-[11px] text-slate-800 cursor-pointer active:scale-95 transition-all shadow-2xs"
              aria-label="Change location"
            >
              <MapPin className="w-3 h-3 text-cyan-600 shrink-0" />
              <span className="font-semibold max-w-[90px] truncate">{currentLocation.name}</span>
              {airQualityData && (
                <span
                  className="px-1.5 py-0.5 text-[10px] font-bold rounded-md"
                  style={{ backgroundColor: `${badgeStyle.hex}20`, color: badgeStyle.hex }}
                >
                  {airQualityData.aqi}
                </span>
              )}
            </button>

            {/* Mobile Dropdown Search Drawer */}
            {showSearchDropdown && (
              <div className="fixed top-12 inset-x-3 rounded-2xl border border-slate-200 bg-white/98 p-3.5 shadow-2xl z-50 text-xs space-y-2.5 max-h-[75vh] overflow-y-auto backdrop-blur-xl animate-in fade-in slide-in-from-top-2 duration-150">
                <div className="flex items-center justify-between border-b border-slate-100 pb-2">
                  <span className="font-bold text-slate-900 text-sm">Select Global Smog Location</span>
                  <button
                    type="button"
                    onClick={() => setShowSearchDropdown(false)}
                    aria-label="Close location menu"
                    className="p-1 rounded-md text-slate-400 hover:text-slate-800"
                  >
                    ✕
                  </button>
                </div>
                {gpsError && (
                  <div role="alert" className="text-[11px] text-rose-700 bg-rose-50 border border-rose-200 rounded-lg px-2.5 py-1.5">
                    {gpsError}
                  </div>
                )}

                {/* Mobile Search Input */}
                <div className="flex items-center gap-2 px-3 py-2 rounded-xl bg-slate-50 border border-slate-200 text-sm focus-within:border-cyan-500">
                  <Search className="w-4 h-4 text-slate-400" />
                  <input
                    type="text"
                    placeholder="Search any city or region globally..."
                    value={searchQuery}
                    autoFocus
                    onChange={(e) => handleSearchChange(e.target.value)}
                    className="bg-transparent text-slate-800 text-xs w-full focus:outline-none placeholder-slate-400"
                  />
                  {isSearching && <Loader2 className="w-3.5 h-3.5 text-cyan-600 animate-spin" />}
                </div>

                {/* Mobile GPS Trigger Button */}
                <button
                  onClick={handleGpsDetect}
                  disabled={isDetectingGps}
                  className="w-full flex items-center justify-center gap-2 p-2.5 rounded-xl bg-cyan-50 text-cyan-800 border border-cyan-200 font-semibold cursor-pointer active:scale-98 transition-all"
                >
                  <MapPin className={`w-4 h-4 text-cyan-600 ${isDetectingGps ? 'animate-bounce' : ''}`} />
                  <span>{isDetectingGps ? 'Detecting GPS...' : '📍 Use My Live GPS Location'}</span>
                </button>

                <div className="text-[10px] uppercase font-bold text-slate-400 px-1 pt-1">
                  {searchResults.length > 0 ? 'Search Results' : 'Major Global Smog Hotspots'}
                </div>

                <div className="space-y-1">
                  {(searchResults.length > 0 ? searchResults : PRESET_LOCATIONS).map((loc) => (
                    <button
                      key={loc.id}
                      onClick={() => {
                        onSelectLocation(loc)
                        setShowSearchDropdown(false)
                        setSearchQuery('')
                      }}
                      className={`w-full flex items-center justify-between p-2.5 rounded-xl text-left transition-colors cursor-pointer ${
                        currentLocation.id === loc.id
                          ? 'bg-slate-100 text-slate-900 font-bold border border-slate-200'
                          : 'text-slate-700 hover:bg-slate-50'
                      }`}
                    >
                      <div className="flex items-center gap-2.5">
                        <span className="text-base">{loc.flag}</span>
                        <div>
                          <div className="font-semibold text-slate-900 text-xs">{loc.name}</div>
                          <div className="text-[10px] text-slate-400">{loc.region}, {loc.country}</div>
                        </div>
                      </div>
                      <span className="text-[10px] text-slate-400 font-mono">
                        {loc.latitude.toFixed(1)}°, {loc.longitude.toFixed(1)}°
                      </span>
                    </button>
                  ))}
                </div>
              </div>
            )}
          </div>

          {/* Right Controls: Gemini AI Status & Settings */}
          <div className="flex items-center gap-1.5">
            <button
              onClick={onOpenApiKeyModal}
              className={`flex items-center gap-1 px-2 sm:px-2.5 py-1 rounded-lg text-[11px] font-semibold border transition-all cursor-pointer ${
                hasApiKey
                  ? 'bg-emerald-50 text-emerald-800 border-emerald-200 hover:bg-emerald-100/80 shadow-2xs'
                  : 'bg-slate-100 text-slate-700 border-slate-200 hover:bg-slate-200/70'
              }`}
              title="Configure Google Gemini API Key"
            >
              <Key className="w-3 h-3 text-cyan-600" />
              <span className="hidden sm:inline">
                {hasApiKey ? 'Gemini Live' : 'AI Offline'}
              </span>
              <span className="sm:hidden text-[10px]">
                {hasApiKey ? 'Live' : 'AI'}
              </span>
              {hasApiKey && <CheckCircle2 className="w-3 h-3 text-emerald-600" />}
            </button>

            {/* User Profile & Settings Trigger */}
            <button
              onClick={onOpenSettingsModal}
              className="flex items-center gap-1.5 p-0.5 sm:px-2 sm:py-1 rounded-lg bg-slate-100 hover:bg-slate-200/80 border border-slate-200 text-[11px] font-semibold text-slate-800 cursor-pointer active:scale-95 transition-all shadow-2xs"
              title="Manage Profile & Settings"
            >
              <div className="w-5 h-5 rounded-md bg-gradient-to-tr from-cyan-600 via-blue-600 to-indigo-600 flex items-center justify-center text-[9px] font-black text-white">
                {userInitials}
              </div>
              <span className="hidden sm:inline max-w-[90px] truncate text-slate-700">
                {user?.name || (isGuest ? 'Guest' : 'User')}
              </span>
            </button>
          </div>
        </div>
      </div>
    </header>
  )
}
