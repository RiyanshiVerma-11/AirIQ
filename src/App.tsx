import React, { useState, useEffect, Suspense, lazy } from 'react'
import { Sparkles, ShieldAlert, Loader2 } from 'lucide-react'
import { useAirQuality } from './hooks/useAirQuality'
import { useHouseholdProfile } from './hooks/useHouseholdProfile'
import { getStoredGeminiKey } from './services/geminiService'
import { AuthProvider } from './contexts/AuthContext'
import { useAuthContext } from './contexts/useAuthContext'
import { AuthContainer } from './components/auth/AuthContainer'
import { OnboardingWizard } from './components/onboarding/OnboardingWizard'
import { SettingsModal } from './components/settings/SettingsModal'
import { isOnboardingComplete, getOnboardingProfile, toHouseholdProfile } from './services/onboardingService'
import { Navbar } from './components/Navbar'
import { Sidebar } from './components/Sidebar'
import { BottomDockNav } from './components/BottomDockNav'
import { AQIDashboard } from './components/AQIDashboard'
import { ErrorBoundary } from './components/common/ErrorBoundary'
import type { LocationData } from './types'
import './App.css'

const RoutineGenerator = lazy(() =>
  import('./components/RoutineGenerator').then((m) => ({ default: m.RoutineGenerator }))
)
const IAQSimulator = lazy(() =>
  import('./components/IAQSimulator').then((m) => ({ default: m.IAQSimulator }))
)
const SustainableSwaps = lazy(() =>
  import('./components/SustainableSwaps').then((m) => ({ default: m.SustainableSwaps }))
)
const AuraAIChat = lazy(() =>
  import('./components/AuraAIChat').then((m) => ({ default: m.AuraAIChat }))
)
const CommunityWatch = lazy(() =>
  import('./components/CommunityWatch').then((m) => ({ default: m.CommunityWatch }))
)
const FamilyActionPlan = lazy(() =>
  import('./components/FamilyActionPlan').then((m) => ({ default: m.FamilyActionPlan }))
)

function AppContent() {
  const { isAuthenticated, isLoading: isLoadingAuth, user } = useAuthContext()

  const [hasCompletedOnboarding, setHasCompletedOnboarding] = useState<boolean>(() => {
    return isOnboardingComplete()
  })

  const [isSettingsOpen, setIsSettingsOpen] = useState(false)
  const [isSidebarCollapsed, setIsSidebarCollapsed] = useState(false)

  const { currentLocation, selectLocation, data: airQualityData, loading: isLoadingAQI, refresh } =
    useAirQuality()
  const { profile, updateProfile } = useHouseholdProfile()

  const [activeTab, setActiveTab] = useState<string>('dashboard')
  const [isKeyModalOpen, setIsKeyModalOpen] = useState<boolean>(false)
  const [hasApiKey, setHasApiKey] = useState<boolean>(() => !!getStoredGeminiKey())

  useEffect(() => {
    window.scrollTo({ top: 0, behavior: 'instant' })
  }, [activeTab, isAuthenticated, hasCompletedOnboarding])

  const handleKeyUpdated = () => {
    setHasApiKey(!!getStoredGeminiKey())
  }

  // When user finishes onboarding, IMMEDIATELY synchronize profile & location!
  const handleOnboardingFinish = (selectedLocation: LocationData | null) => {
    if (selectedLocation) {
      selectLocation(selectedLocation)
    }
    const completedOnboarding = getOnboardingProfile()
    updateProfile(toHouseholdProfile(completedOnboarding))
    setHasCompletedOnboarding(true)
  }

  // 1. Loading Authentication State
  if (isLoadingAuth) {
    return (
      <div className="min-h-screen bg-slate-50 flex flex-col items-center justify-center space-y-4 text-slate-800">
        <Loader2 className="w-10 h-10 text-cyan-600 animate-spin" />
        <p className="text-xs text-slate-500 font-medium">Initializing AirIQ CleanAir Session...</p>
      </div>
    )
  }

  // 2. Unauthenticated State -> Welcome Splash, Sign Up, Sign In, or Guest
  if (!isAuthenticated) {
    return (
      <AuthContainer
        onAuthSuccess={() => {
          const completed = isOnboardingComplete()
          if (completed) {
            const onb = getOnboardingProfile()
            updateProfile(toHouseholdProfile(onb))
            if (onb.location) selectLocation(onb.location)
          }
          setHasCompletedOnboarding(completed)
        }}
      />
    )
  }

  // 3. Authenticated but Onboarding Not Completed -> 6-Step Wizard
  if (!hasCompletedOnboarding) {
    return (
      <OnboardingWizard
        userName={user?.name || ''}
        onCompleteOnboarding={handleOnboardingFinish}
        onSkip={() => setHasCompletedOnboarding(true)}
      />
    )
  }

  // 4. Authenticated & Onboarded -> Main Full AirIQ Product Application
  return (
    <div className="min-h-screen flex bg-slate-50 text-slate-900 selection:bg-cyan-500/20 selection:text-cyan-900">
      <a
        href="#main-content"
        className="sr-only focus:not-sr-only focus:fixed focus:top-2 focus:left-2 focus:z-50 focus:px-4 focus:py-2 focus:rounded-xl focus:bg-slate-900 focus:text-white focus:text-xs focus:font-bold"
      >
        Skip to main content
      </a>

      {/* Hideable / Collapsible Sidebar (Desktop) */}
      <Sidebar
        activeTab={activeTab}
        onSelectTab={setActiveTab}
        isCollapsed={isSidebarCollapsed}
        onToggleCollapse={() => setIsSidebarCollapsed(!isSidebarCollapsed)}
        currentLocation={currentLocation}
        airQualityData={airQualityData}
        hasApiKey={hasApiKey}
        onOpenApiKeyModal={() => setIsKeyModalOpen(true)}
        onOpenSettingsModal={() => setIsSettingsOpen(true)}
      />

      {/* Main Content Column */}
      <div className="flex-1 flex flex-col min-w-0 min-h-screen">
        {/* Navigation Header */}
        <Navbar
          currentLocation={currentLocation}
          onSelectLocation={selectLocation}
          airQualityData={airQualityData}
          activeTab={activeTab}
          onSelectTab={setActiveTab}
          onOpenApiKeyModal={() => setIsKeyModalOpen(true)}
          onOpenSettingsModal={() => setIsSettingsOpen(true)}
          hasApiKey={hasApiKey}
          isSidebarCollapsed={isSidebarCollapsed}
          onToggleSidebar={() => setIsSidebarCollapsed(!isSidebarCollapsed)}
        />

        {/* Main Content Viewport */}
        <main
          id="main-content"
          tabIndex={-1}
          className="flex-1 w-full max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 pt-5 pb-28 md:pb-12 focus:outline-none"
        >
          {isLoadingAQI && !airQualityData ? (
            <div className="flex flex-col items-center justify-center h-96 space-y-4">
              <Loader2 className="w-10 h-10 text-cyan-600 animate-spin" />
              <div className="text-center">
                <h3 className="text-base font-bold text-slate-900">
                  Gathering Atmospheric & Smog Intelligence...
                </h3>
                <p className="text-xs text-slate-500 mt-1">
                  Querying planetary boundary layers and real-time particulate stations for {currentLocation.name}
                </p>
              </div>
            </div>
          ) : airQualityData ? (
            <div className="animate-in fade-in duration-200">
              {activeTab === 'dashboard' && (
                <AQIDashboard
                  data={airQualityData}
                  profile={profile}
                  onOpenSettings={() => setIsSettingsOpen(true)}
                  onNavigateTab={(tab) => setActiveTab(tab)}
                  onSelectLocation={selectLocation}
                />
              )}

              <Suspense
                fallback={
                  <div className="flex items-center justify-center py-20 text-xs text-slate-500 gap-2">
                    <Loader2 className="w-5 h-5 text-cyan-600 animate-spin" />
                    <span>Loading view...</span>
                  </div>
                }
              >
                {activeTab === 'routine' && (
                  <RoutineGenerator
                    profile={profile}
                    onUpdateProfile={updateProfile}
                    airQualityData={airQualityData}
                  />
                )}

                {activeTab === 'iaq-lab' && <IAQSimulator airQualityData={airQualityData} />}

                {activeTab === 'swaps' && <SustainableSwaps profile={profile} />}

                {activeTab === 'aura-ai' && (
                  <AuraAIChat
                    airQualityData={airQualityData}
                    profile={profile}
                    isKeyModalOpen={isKeyModalOpen}
                    onCloseKeyModal={() => setIsKeyModalOpen(false)}
                    onKeyUpdated={handleKeyUpdated}
                  />
                )}

                {activeTab === 'community' && <CommunityWatch />}

                {activeTab === 'action-plan' && (
                  <FamilyActionPlan
                    profile={profile}
                    airQualityData={airQualityData}
                  />
                )}
              </Suspense>
            </div>
          ) : (
            <div className="p-8 text-center text-slate-500">
              <ShieldAlert className="w-12 h-12 text-rose-500 mx-auto mb-2" />
              <p>Could not initialize air quality sensors. Please reload.</p>
              <button
                onClick={refresh}
                className="mt-3 px-4 py-2 rounded-xl bg-cyan-600 text-white text-xs font-bold cursor-pointer hover:bg-cyan-500 transition-colors"
              >
                Retry Connection
              </button>
            </div>
          )}
        </main>

        {/* Floating Aura AI Quick Launcher (Desktop only) */}
        {activeTab !== 'aura-ai' && airQualityData && (
          <button
            onClick={() => setActiveTab('aura-ai')}
            className="hidden md:flex fixed bottom-6 right-6 z-40 items-center gap-2 px-4 py-3 rounded-full bg-gradient-to-r from-cyan-600 via-blue-600 to-indigo-600 text-white shadow-lg shadow-blue-500/25 hover:scale-105 active:scale-95 transition-all text-xs font-bold print:hidden cursor-pointer"
          >
            <Sparkles className="w-4 h-4 animate-spin text-cyan-200" />
            <span>Ask Aura AI</span>
            <span className="w-2 h-2 rounded-full bg-emerald-400 animate-ping" />
          </button>
        )}

        {/* Mobile Sticky Bottom Navigation Dock (All 7 tabs) */}
        <BottomDockNav
          activeTab={activeTab}
          onSelectTab={setActiveTab}
          airQualityData={airQualityData}
        />
      </div>

      {/* Settings Modal */}
      <SettingsModal
        isOpen={isSettingsOpen}
        onClose={() => setIsSettingsOpen(false)}
        onReOnboard={() => {
          setHasCompletedOnboarding(false)
        }}
        onOpenApiKeyModal={() => setIsKeyModalOpen(true)}
      />
    </div>
  )
}

export default function App() {
  return (
    <ErrorBoundary>
      <AuthProvider>
        <AppContent />
      </AuthProvider>
    </ErrorBoundary>
  )
}
