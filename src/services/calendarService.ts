import type { AirQualityData, HouseholdProfile } from '../types'

export interface ActionCalendarEvent {
  id: string
  title: string
  startHour: number
  startMinute: number
  endHour: number
  endMinute: number
  description: string
  location: string
}

function pad2(n: number): string {
  return String(n).padStart(2, '0')
}

function formatLocalIcsDateTime(baseDate: Date, hour: number, minute: number): string {
  return (
    `${baseDate.getFullYear()}${pad2(baseDate.getMonth() + 1)}${pad2(baseDate.getDate())}` +
    `T${pad2(hour)}${pad2(minute)}00`
  )
}

function formatUtcStamp(date: Date): string {
  return (
    `${date.getUTCFullYear()}${pad2(date.getUTCMonth() + 1)}${pad2(date.getUTCDate())}` +
    `T${pad2(date.getUTCHours())}${pad2(date.getUTCMinutes())}${pad2(date.getUTCSeconds())}Z`
  )
}

function escapeIcsText(text: string): string {
  return text
    .replace(/\\/g, '\\\\')
    .replace(/\n/g, '\\n')
    .replace(/,/g, '\\,')
    .replace(/;/g, '\\;')
}

export function buildActionPlanCalendarEvents(
  profile: HouseholdProfile,
  airQualityData: AirQualityData
): ActionCalendarEvent[] {
  const city = airQualityData.location.name
  const shieldNote = profile.hasAsthmaOrCOPD
    ? 'Asthma/COPD Active Shield: keep reliever inhalers accessible.'
    : 'Standard household respiratory protection.'

  return [
    {
      id: 'morning-inversion-lockdown',
      title: `AirIQ: Morning Inversion Lockdown (${city})`,
      startHour: 6,
      startMinute: 0,
      endHour: 9,
      endMinute: 30,
      location: city,
      description: [
        `Current AQI: ${airQualityData.aqi} (${airQualityData.category})`,
        '• STRICT LOCKDOWN: Keep windows & exterior doors sealed.',
        '• Avoid morning walks/jogging; wear N95/FFP2 if commuting.',
        `• ${shieldNote}`,
      ].join('\n'),
    },
    {
      id: 'golden-solar-flush',
      title: `AirIQ: Golden Solar Ventilation Window (${city})`,
      startHour: 12,
      startMinute: 30,
      endHour: 15,
      endMinute: 30,
      location: city,
      description: [
        'Planetary boundary layer lifts — best window for fresh air exchange.',
        '• Open windows for a rapid 15-minute cross-ventilation flush if outdoor AQI permits.',
        '• Complete essential outdoor errands before evening cooling.',
      ].join('\n'),
    },
    {
      id: 'night-inversion-seal',
      title: `AirIQ: Night Inversion Seal & Sanctuary Mode (${city})`,
      startHour: 20,
      startMinute: 30,
      endHour: 23,
      endMinute: 30,
      location: city,
      description: [
        'Nocturnal thermal inversion traps surface PM2.5.',
        '• Seal bedroom sanctuary doors with draft-blockers.',
        '• Run HEPA / Corsi-Rosenthal purifier on sleep/medium mode.',
        '• No candles, incense, or mosquito coils indoors.',
      ].join('\n'),
    },
  ]
}

/**
 * Generates an RFC 5545 .ics calendar file with daily recurrence and VALARM reminders
 * compatible with Apple Calendar (iOS/macOS), Outlook, and Google Calendar import.
 */
export function generateActionPlanIcs(
  events: ActionCalendarEvent[],
  alarmMinutesBefore = 15
): string {
  const now = new Date()
  const dtStamp = formatUtcStamp(now)
  const alarmTrigger = alarmMinutesBefore > 0 ? `-PT${alarmMinutesBefore}M` : 'PT0M'

  const lines: string[] = [
    'BEGIN:VCALENDAR',
    'VERSION:2.0',
    'PRODID:-//AirIQ//Smog Defense Action Plan//EN',
    'CALSCALE:GREGORIAN',
    'METHOD:PUBLISH',
    'X-WR-CALNAME:AirIQ Smog Defense Plan',
  ]

  for (const ev of events) {
    const dtStart = formatLocalIcsDateTime(now, ev.startHour, ev.startMinute)
    const dtEnd = formatLocalIcsDateTime(now, ev.endHour, ev.endMinute)

    lines.push(
      'BEGIN:VEVENT',
      `UID:airiq-${ev.id}@airiq.app`,
      `DTSTAMP:${dtStamp}`,
      `DTSTART:${dtStart}`,
      `DTEND:${dtEnd}`,
      'RRULE:FREQ=DAILY',
      `SUMMARY:${escapeIcsText(ev.title)}`,
      `LOCATION:${escapeIcsText(ev.location)}`,
      `DESCRIPTION:${escapeIcsText(ev.description)}`,
      'BEGIN:VALARM',
      'ACTION:DISPLAY',
      `DESCRIPTION:${escapeIcsText(`Reminder: ${ev.title}`)}`,
      `TRIGGER:${alarmTrigger}`,
      'END:VALARM',
      'END:VEVENT'
    )
  }

  lines.push('END:VCALENDAR')
  return lines.join('\r\n')
}

export function downloadActionPlanIcs(
  events: ActionCalendarEvent[],
  alarmMinutesBefore = 15
): void {
  const icsContent = generateActionPlanIcs(events, alarmMinutesBefore)
  const blob = new Blob([icsContent], { type: 'text/calendar;charset=utf-8' })
  const url = URL.createObjectURL(blob)
  const link = document.createElement('a')
  link.href = url
  link.download = 'AirIQ-Smog-Defense-Plan.ics'
  document.body.appendChild(link)
  link.click()
  document.body.removeChild(link)
  URL.revokeObjectURL(url)
}

export function buildGoogleCalendarUrl(ev: ActionCalendarEvent): string {
  const now = new Date()
  const start = formatLocalIcsDateTime(now, ev.startHour, ev.startMinute)
  const end = formatLocalIcsDateTime(now, ev.endHour, ev.endMinute)

  const params = new URLSearchParams({
    action: 'TEMPLATE',
    text: ev.title,
    dates: `${start}/${end}`,
    details: ev.description,
    location: ev.location,
    recur: 'RRULE:FREQ=DAILY',
  })

  return `https://calendar.google.com/calendar/render?${params.toString()}`
}
