import { test, describe } from 'node:test'
import assert from 'node:assert/strict'
import './ts-loader.mjs'

const {
  PRESET_LOCATIONS,
  getCategoryFromAQI,
  getCategoryBadgeColor,
  computeCigarettesEquivalent,
  computeAlveolarLungDeposition,
  evaluateThermalInversion,
  getMockAirQualityData,
} = await import('../src/services/airQualityService.ts')

const { simulateIndoorAirQuality } = await import('../src/services/iaqPhysicsService.ts')
const { generateDailySmogRoutine } = await import('../src/services/routineGeneratorService.ts')
const { calculateHouseholdImpact } = await import('../src/services/alternativesEngineService.ts')
const {
  buildActionPlanCalendarEvents,
  generateActionPlanIcs,
  buildGoogleCalendarUrl,
} = await import('../src/services/calendarService.ts')
const { getErrorMessage } = await import('../src/utils/errorUtils.ts')

const SAMPLE_PROFILE = {
  adults: 2,
  children: 1,
  seniors: 1,
  hasAsthmaOrCOPD: true,
  hasPets: false,
  homeType: 'apartment',
  homeAreaSqFt: 1100,
  ventilationSealing: 'moderate',
  existingPurifier: 'none',
  commuteMode: 'two_wheeler',
  dailyCommuteKm: 18,
  cookingFuel: 'lpg',
  winterHeating: 'gas_heater',
  budgetSensitivity: 'strict_budget_diy',
}

describe('AirIQ Production Services Unit Tests', () => {
  test('airQualityService maps all AQI breakpoints to exact categories and badges', () => {
    assert.equal(getCategoryFromAQI(35), 'Good')
    assert.equal(getCategoryFromAQI(75), 'Moderate')
    assert.equal(getCategoryFromAQI(125), 'Unhealthy for Sensitive Groups')
    assert.equal(getCategoryFromAQI(175), 'Unhealthy')
    assert.equal(getCategoryFromAQI(250), 'Very Unhealthy')
    assert.equal(getCategoryFromAQI(350), 'Hazardous')
    assert.equal(getCategoryFromAQI(450), 'Severe Emergency')

    const badge = getCategoryBadgeColor('Very Unhealthy')
    assert.ok(badge.bg.startsWith('bg-'))
    assert.ok(badge.hex.startsWith('#'))
  })

  test('airQualityService calculates physiological and thermal inversion metrics accurately', () => {
    assert.equal(computeCigarettesEquivalent(22), 1.0)
    assert.equal(computeAlveolarLungDeposition(100), 0.87)

    const morningTrap = evaluateThermalInversion(3, 80, 7)
    assert.equal(morningTrap.risk, 'Extreme')
    assert.equal(morningTrap.boundaryLayerM, 120)

    const solarLift = evaluateThermalInversion(8, 45, 14)
    assert.equal(solarLift.risk, 'Low')
    assert.equal(solarLift.boundaryLayerM, 850)

    const mock = getMockAirQualityData(PRESET_LOCATIONS[0])
    assert.equal(mock.hourlyForecast.length, 24)
    assert.ok(mock.aqi > 0)
  })

  test('iaqPhysicsService simulates Corsi-Rosenthal filtration and indoor source spikes', () => {
    const clean = simulateIndoorAirQuality({
      outdoorPM25: 350,
      roomLengthM: 5,
      roomWidthM: 4,
      roomHeightM: 2.8,
      buildingSealingLevel: 'standard',
      filtrationMode: 'diy_corsi_rosenthal_4filter',
      purifierCount: 1,
      indoorSources: {
        fryingCooking: false,
        incenseCandles: false,
        unventedGasHeater: false,
        smoking: false,
      },
    })
    assert.ok(clean.equilibriumIndoorPM25 <= 15)
    assert.ok(clean.cleanAirRetentionPercent >= 90)
    assert.ok(clean.totalCADR_CFM === 485)

    const smoky = simulateIndoorAirQuality({
      outdoorPM25: 200,
      roomLengthM: 4,
      roomWidthM: 4,
      roomHeightM: 2.5,
      buildingSealingLevel: 'drafty',
      filtrationMode: 'none',
      purifierCount: 0,
      indoorSources: {
        fryingCooking: true,
        incenseCandles: true,
        unventedGasHeater: false,
        smoking: true,
      },
    })
    assert.ok(smoky.equilibriumIndoorPM25 > 200)
  })

  test('calendarService generates valid RFC 5545 .ics events with VALARM triggers and Google Calendar URLs', () => {
    const aqData = getMockAirQualityData(PRESET_LOCATIONS[0])
    const events = buildActionPlanCalendarEvents(SAMPLE_PROFILE, aqData)
    assert.equal(events.length, 3)

    const ics15 = generateActionPlanIcs(events, 15)
    assert.ok(ics15.startsWith('BEGIN:VCALENDAR'))
    assert.ok(ics15.includes('RRULE:FREQ=DAILY'))
    assert.ok(ics15.includes('TRIGGER:-PT15M'))
    assert.ok(ics15.endsWith('END:VCALENDAR'))

    const icsZero = generateActionPlanIcs(events, 0)
    assert.ok(icsZero.includes('TRIGGER:PT0M'))

    const gcalUrl = buildGoogleCalendarUrl(events[0])
    assert.ok(gcalUrl.startsWith('https://calendar.google.com/calendar/render?'))
    assert.ok(gcalUrl.includes('recur=RRULE%3AFREQ%3DDAILY'))
  })

  test('routineGeneratorService and alternativesEngineService adapt output to household profile', () => {
    const aqData = getMockAirQualityData(PRESET_LOCATIONS[0])
    const routine = generateDailySmogRoutine(SAMPLE_PROFILE, aqData)
    assert.ok(routine.slots.length >= 4)
    assert.ok(routine.overallExposureReductionPercent > 0)
    assert.ok(routine.slots.some((s) => s.actionableRecommendation.includes('Two-wheeler')))

    const impact = calculateHouseholdImpact(SAMPLE_PROFILE)
    assert.ok(impact.monthlyPM25AvertedG > 0)
    assert.ok(impact.recommendedSwaps.some((s) => s.id === 'heating-clean-heatpump'))
    assert.ok(impact.personalExposureDropPercent <= 88)
  })

  test('errorUtils extracts safe readable messages from unknown errors', () => {
    assert.equal(getErrorMessage(new Error('GPS blocked'), 'fallback'), 'GPS blocked')
    assert.equal(getErrorMessage('Network timeout', 'fallback'), 'Network timeout')
    assert.equal(getErrorMessage('', 'fallback'), 'fallback')
    assert.equal(getErrorMessage({ code: 500 }, 'fallback'), 'fallback')
  })
})
