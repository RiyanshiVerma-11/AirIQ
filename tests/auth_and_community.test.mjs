import { test, describe, beforeEach } from 'node:test'
import assert from 'node:assert/strict'
import './ts-loader.mjs'

// Minimal localStorage polyfill for Node unit tests
const memoryStore = new Map()
globalThis.localStorage = {
  getItem(key) {
    return memoryStore.has(key) ? memoryStore.get(key) : null
  },
  setItem(key, value) {
    memoryStore.set(key, String(value))
  },
  removeItem(key) {
    memoryStore.delete(key)
  },
  clear() {
    memoryStore.clear()
  },
}

const auth = await import('../src/services/authService.ts')
const onboarding = await import('../src/services/onboardingService.ts')
const community = await import('../src/services/communityService.ts')
const { EMPTY_ONBOARDING_PROFILE } = await import('../src/types/onboarding.ts')
const { PRESET_LOCATIONS, getMockAirQualityData } = await import('../src/services/airQualityService.ts')
const { synthesizeProgrammaticDynamicRoutine } = await import('../src/services/aiRoutineGenerator.ts')
const { generateOfflineExpertResponse, setStoredGeminiKey, getStoredGeminiKey } = await import('../src/services/geminiService.ts')

describe('AirIQ Auth, Onboarding, Community & AI Fallback Tests', () => {
  beforeEach(() => {
    memoryStore.clear()
  })

  test('authService enforces password length, duplicate check, PBKDF2 hashing, and guest/session lifecycle', async () => {
    await assert.rejects(() => auth.signUp('Priya', 'priya@airiq.org', '123'), /at least 6 characters/)

    const user = await auth.signUp('Priya Sharma', 'Priya@AirIQ.org', 'cleanair123')
    assert.equal(user.email, 'priya@airiq.org')
    assert.equal(auth.isAuthenticated(), true)

    await assert.rejects(() => auth.signUp('Priya', 'priya@airiq.org', 'cleanair123'), /already exists/)

    auth.signOut()
    assert.equal(auth.isAuthenticated(), false)

    await assert.rejects(() => auth.signIn('priya@airiq.org', 'wrongpass'), /Incorrect password/)
    const signedIn = await auth.signIn('priya@airiq.org', 'cleanair123')
    assert.equal(signedIn.name, 'Priya Sharma')

    auth.updateUserName('Priya S.')
    assert.equal(auth.getCurrentUser()?.user.name, 'Priya S.')

    const demoUser = await auth.signIn('demo.family@airiq.org', 'cleanair2024')
    assert.equal(demoUser.id, 'user_demo_family')

    const guest = auth.signInAsGuest()
    assert.equal(guest.name, 'Guest')
    assert.equal(auth.getCurrentUser()?.isGuest, true)
  })

  test('onboardingService saves progress and converts OnboardingProfile to HouseholdProfile', () => {
    assert.equal(onboarding.isOnboardingComplete(), false)

    const profile = {
      ...EMPTY_ONBOARDING_PROFILE,
      members: [{ role: 'adult' }, { role: 'adult' }, { role: 'child', ageBracket: 'toddler_3_5' }],
      health: {
        hasAsthmaOrCOPD: true,
        hasHeartCondition: false,
        isPregnant: false,
        hasAllergies: true,
        hasPets: true,
      },
      lifestyle: {
        ...EMPTY_ONBOARDING_PROFILE.lifestyle,
        commuteMode: 'metro_subway',
        dailyCommuteKm: 24,
        homeAreaSqFt: 1400,
      },
    }

    onboarding.completeOnboarding(profile)
    assert.equal(onboarding.isOnboardingComplete(), true)

    const converted = onboarding.toHouseholdProfile(profile)
    assert.equal(converted.adults, 2)
    assert.equal(converted.children, 1)
    assert.equal(converted.hasAsthmaOrCOPD, true)
    assert.equal(converted.hasPets, true)
    assert.equal(converted.commuteMode, 'metro_subway')

    onboarding.resetOnboarding()
    assert.equal(onboarding.isOnboardingComplete(), false)
  })

  test('communityService persists reports and challenges cleanly in localStorage', () => {
    const initial = community.getCommunityReports()
    assert.ok(initial.length > 0)

    const newReport = {
      id: 'rep_test_1',
      reporterName: 'Riya',
      locationNeighborhood: 'Sector 18',
      category: 'biomass_leaf_burning',
      severity: 'high',
      description: 'Smoke near park gate',
      timestamp: new Date().toISOString(),
      status: 'pending',
      upvotes: 1,
    }
    community.saveCommunityReports([newReport, ...initial])
    const loadedReports = community.getCommunityReports()
    assert.equal(loadedReports[0].locationNeighborhood, 'Sector 18')

    const challenges = community.getCommunityChallenges()
    assert.ok(challenges.length > 0)
    const toggled = [{ ...challenges[0], joinedByUser: !challenges[0].joinedByUser }, ...challenges.slice(1)]
    community.saveCommunityChallenges(toggled)
    assert.equal(community.getCommunityChallenges()[0].joinedByUser, !challenges[0].joinedByUser)
  })

  test('aiRoutineGenerator & geminiService provide reliable offline domain fallbacks', () => {
    const aq = getMockAirQualityData(PRESET_LOCATIONS[0])
    const profile = onboarding.toHouseholdProfile(EMPTY_ONBOARDING_PROFILE)

    const routine = synthesizeProgrammaticDynamicRoutine(profile, aq)
    assert.ok(routine.slots.length >= 4)
    assert.ok(routine.emergencyChecklist.length >= 3)

    setStoredGeminiKey('AIzaSyTestKey123')
    assert.equal(getStoredGeminiKey(), 'AIzaSyTestKey123')
    setStoredGeminiKey('')

    const reply = generateOfflineExpertResponse({
      userMessage: 'How can I build a Corsi-Rosenthal box?',
      persona: 'engineering',
      currentAQI: aq,
      householdProfile: profile,
    })
    assert.ok(reply.includes('Corsi-Rosenthal'))
  })
})
