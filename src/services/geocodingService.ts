import type { LocationData } from '../types'
import { PRESET_LOCATIONS } from '../constants/locations'

export interface GeocodingResult {
  id: string
  name: string
  region: string
  country: string
  latitude: number
  longitude: number
  typicalWinterPhenomenon: string
}

interface OpenMeteoGeocodingItem {
  id?: number | string
  name: string
  admin1?: string
  country?: string
  country_code?: string
  latitude: number
  longitude: number
}

export async function searchGlobalLocations(query: string): Promise<LocationData[]> {
  const trimmed = query.trim()
  if (!trimmed || trimmed.length < 2) return PRESET_LOCATIONS

  try {
    const controller = new AbortController()
    const timeoutId = setTimeout(() => controller.abort(), 4000)

    const url = `https://geocoding-api.open-meteo.com/v1/search?name=${encodeURIComponent(
      trimmed
    )}&count=6&language=en&format=json`

    const res = await fetch(url, { signal: controller.signal })
    clearTimeout(timeoutId)

    if (!res.ok) {
      return filterPresetLocations(trimmed)
    }

    const data: { results?: OpenMeteoGeocodingItem[] } = await res.json()
    if (!data.results || data.results.length === 0) {
      return filterPresetLocations(trimmed)
    }

    return data.results.map((item, idx) => ({
      id: `custom-${item.id || idx}-${item.name.toLowerCase()}`,
      name: item.name,
      region: item.admin1 || item.country || 'Region',
      country: item.country || '',
      flag: getCountryFlag(item.country_code),
      latitude: item.latitude,
      longitude: item.longitude,
      isCustom: true,
      typicalWinterPhenomenon: `Urban atmospheric conditions at ${item.name} (${item.latitude.toFixed(2)}°, ${item.longitude.toFixed(2)}°). Dynamic boundary layer and diurnal inversion tracking active.`,
    }))
  } catch (err) {
    console.warn('Geocoding search error, filtering local presets', err)
    return filterPresetLocations(trimmed)
  }
}

export async function detectUserGeolocation(): Promise<LocationData | null> {
  if (typeof window === 'undefined' || !navigator.geolocation) {
    throw new Error('Geolocation is not supported by your browser')
  }

  return new Promise((resolve, reject) => {
    navigator.geolocation.getCurrentPosition(
      async (position) => {
        const { latitude, longitude } = position.coords
        let cityName = 'My Live Location'
        let regionName = `GPS (${latitude.toFixed(2)}°, ${longitude.toFixed(2)}°)`
        let countryName = 'Live GPS'
        let countryCode = ''

        try {
          // Real reverse geocoding via BigDataCloud (free, no key, browser CORS-friendly)
          const controller = new AbortController()
          const timeoutId = setTimeout(() => controller.abort(), 5000)
          const url = `https://api.bigdatacloud.net/data/reverse-geocode-client?latitude=${encodeURIComponent(
            latitude
          )}&longitude=${encodeURIComponent(longitude)}&localityLanguage=en`
          const res = await fetch(url, { signal: controller.signal }).catch(() => null)
          clearTimeout(timeoutId)

          if (res && res.ok) {
            const data = await res.json()
            cityName =
              data.city ||
              data.locality ||
              data.principalSubdivision ||
              cityName
            regionName =
              data.principalSubdivision ||
              data.localityInfo?.administrative?.[1]?.name ||
              regionName
            countryName = data.countryName || countryName
            countryCode = data.countryCode || countryCode
          }
        } catch {
          // Keep coordinate-based fallback label if reverse geocoding times out
        }

        resolve({
          id: `gps-${latitude.toFixed(3)}-${longitude.toFixed(3)}`,
          name: cityName,
          region: regionName,
          country: countryName,
          flag: countryCode ? getCountryFlag(countryCode) : '📍',
          latitude,
          longitude,
          isCustom: true,
          typicalWinterPhenomenon:
            'Real-time GPS coordinates. Atmospheric boundary layer height and local thermal inversion dynamically tracked.',
        })
      },
      (error) => {
        if (error.code === 1) {
          reject(new Error('Location permission denied. Please allow location access in your browser.'))
        } else if (error.code === 2) {
          reject(new Error('GPS position unavailable. Please check device location settings.'))
        } else {
          reject(new Error('Location request timed out. Please try again.'))
        }
      },
      { timeout: 10000, enableHighAccuracy: true, maximumAge: 60000 }
    )
  })
}

function filterPresetLocations(query: string): LocationData[] {
  const q = query.toLowerCase()
  const matches = PRESET_LOCATIONS.filter(
    (loc) =>
      loc.name.toLowerCase().includes(q) ||
      loc.country.toLowerCase().includes(q) ||
      loc.region.toLowerCase().includes(q)
  )
  return matches.length > 0 ? matches : PRESET_LOCATIONS
}

function getCountryFlag(countryCode?: string): string {
  if (!countryCode || countryCode.length !== 2) return '🌐'
  const codePoints = countryCode
    .toUpperCase()
    .split('')
    .map((char) => 127397 + char.charCodeAt(0))
  return String.fromCodePoint(...codePoints)
}
