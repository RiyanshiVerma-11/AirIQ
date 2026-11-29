import React, { useState } from 'react'
import { Printer, HeartPulse, Home, Clock, Shield, Calendar, BellRing, Download, ExternalLink, Check } from 'lucide-react'
import type { AirQualityData, HouseholdProfile } from '../types'
import { generateDailySmogRoutine } from '../services/routineGeneratorService'
import {
  buildActionPlanCalendarEvents,
  buildGoogleCalendarUrl,
  downloadActionPlanIcs,
} from '../services/calendarService'
import { PlanQuadrantCard } from './plan/PlanQuadrantCard'
import { EmergencyContactsBar } from './plan/EmergencyContactsBar'

interface FamilyActionPlanProps {
  profile: HouseholdProfile
  airQualityData: AirQualityData
}

export const FamilyActionPlan: React.FC<FamilyActionPlanProps> = ({
  profile,
  airQualityData,
}) => {
  const routine = generateDailySmogRoutine(profile, airQualityData)
  const [generationDate] = useState(() => new Date().toLocaleDateString())
  const [alarmMinutes, setAlarmMinutes] = useState<number>(15)
  const [icsDownloaded, setIcsDownloaded] = useState(false)

  const calendarEvents = buildActionPlanCalendarEvents(profile, airQualityData)

  const handlePrint = () => {
    window.print()
  }

  const handleDownloadIcs = () => {
    downloadActionPlanIcs(calendarEvents, alarmMinutes)
    setIcsDownloaded(true)
    setTimeout(() => setIcsDownloaded(false), 3000)
  }

  return (
    <div className="space-y-6 animate-in fade-in duration-200">
      {/* Open Modern Header & Print Trigger */}
      <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4 border-b border-slate-200 pb-5 print:hidden">
        <div className="space-y-1 max-w-2xl">
          <div className="flex items-center gap-2">
            <Printer className="w-5 h-5 text-indigo-600" />
            <h1 className="text-2xl sm:text-3xl font-black text-slate-900 tracking-tight">
              Family Smog Defense Action Plan
            </h1>
          </div>
          <p className="text-xs sm:text-sm text-slate-600 leading-relaxed">
            One-page protocol sheet ready to print, or sync daily smog windows & alarms directly to Apple Calendar and Google Calendar.
          </p>
        </div>

        <button
          onClick={handlePrint}
          className="inline-flex items-center gap-2 px-4 py-2 rounded-xl bg-indigo-600 hover:bg-indigo-500 text-white text-xs font-bold shadow-md shadow-indigo-500/20 transition-all self-start sm:self-auto cursor-pointer"
        >
          <Printer className="w-4 h-4" />
          <span>Print / Save as PDF</span>
        </button>
      </div>

      {/* Calendar Sync & Daily Alarm Reminders Bar */}
      <div className="rounded-2xl border border-cyan-200 bg-gradient-to-r from-cyan-50/90 via-blue-50/80 to-indigo-50/80 p-4 sm:p-5 space-y-4 print:hidden">
        <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-3">
          <div className="space-y-1">
            <div className="flex items-center gap-2 text-sm font-black text-slate-900">
              <Calendar className="w-4 h-4 text-cyan-600" />
              <span>Save to Google Calendar or Apple Calendar (with Alarms)</span>
            </div>
            <p className="text-xs text-slate-600">
              Sync daily recurring reminders for Morning Lockdown (06:00), Golden Solar Window (12:30), and Night Seal (20:30).
            </p>
          </div>

          <div className="flex flex-wrap items-center gap-2">
            <label htmlFor="action-plan-alarm-select" className="inline-flex items-center gap-1.5 px-3 py-2 rounded-xl bg-white border border-slate-200 text-xs font-semibold text-slate-700">
              <BellRing className="w-3.5 h-3.5 text-amber-600" />
              <span>Alarm:</span>
              <select
                id="action-plan-alarm-select"
                value={alarmMinutes}
                onChange={(e) => setAlarmMinutes(Number(e.target.value))}
                className="bg-transparent font-bold text-slate-900 focus:outline-none cursor-pointer"
              >
                <option value={0}>At start time</option>
                <option value={10}>10 min before</option>
                <option value={15}>15 min before</option>
                <option value={30}>30 min before</option>
              </select>
            </label>

            <button
              type="button"
              onClick={handleDownloadIcs}
              className="inline-flex items-center gap-1.5 px-4 py-2 rounded-xl bg-slate-900 hover:bg-slate-800 text-white text-xs font-bold shadow-sm transition-all cursor-pointer"
            >
              {icsDownloaded ? (
                <>
                  <Check className="w-3.5 h-3.5 text-emerald-400" />
                  <span>Saved .ics with Alarms!</span>
                </>
              ) : (
                <>
                  <Download className="w-3.5 h-3.5" />
                  <span>Apple / Outlook (.ics)</span>
                </>
              )}
            </button>
          </div>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-3 gap-2">
          {calendarEvents.map((ev) => (
            <a
              key={ev.id}
              href={buildGoogleCalendarUrl(ev)}
              target="_blank"
              rel="noopener noreferrer"
              className="flex items-center justify-between gap-2 px-3 py-2 rounded-xl bg-white/90 hover:bg-white border border-slate-200 hover:border-cyan-400 text-xs transition-all group"
            >
              <div className="truncate">
                <div className="font-bold text-slate-900 truncate">
                  {ev.id === 'morning-inversion-lockdown'
                    ? '06:00 AM Morning Lockdown'
                    : ev.id === 'golden-solar-flush'
                      ? '12:30 PM Golden Solar Flush'
                      : '08:30 PM Night Inversion Seal'}
                </div>
                <div className="text-[10px] text-slate-500">Add recurring to Google Calendar</div>
              </div>
              <ExternalLink className="w-3.5 h-3.5 text-cyan-600 shrink-0 group-hover:translate-x-0.5 transition-transform" />
            </a>
          ))}
        </div>
      </div>

      {/* Printable Sheet Container */}
      <div className="rounded-2xl border border-slate-200 bg-white shadow-sm p-5 sm:p-7 space-y-6 text-slate-800 print:border-none print:p-0 print:text-black print:bg-white">
        {/* Header Section */}
        <div className="border-b border-slate-200 print:border-black pb-4 flex flex-col sm:flex-row sm:items-center justify-between gap-3">
          <div>
            <div className="text-[10px] uppercase font-extrabold tracking-widest text-indigo-600 print:text-blue-700">
              AirIQ Urban CleanAir Protocol
            </div>
            <h2 className="text-xl sm:text-2xl font-black text-slate-900 print:text-black tracking-tight">
              Household Winter Smog Action Plan
            </h2>
            <div className="text-xs text-slate-600 print:text-gray-600 mt-1">
              Location: <strong className="text-slate-900 print:text-black">{airQualityData.location.name}</strong> ({airQualityData.location.country}) | AQI: <strong className="text-slate-900 print:text-black">{airQualityData.aqi} ({airQualityData.category})</strong>
            </div>
          </div>

          <div className="text-left sm:text-right text-xs text-slate-600 print:text-gray-600">
            <div>Household: {profile.adults} Adults, {profile.children} Kids, {profile.seniors} Seniors</div>
            <div>Asthma/Respiratory: {profile.hasAsthmaOrCOPD ? '⚠️ ACTIVE SHIELD' : 'None Reported'}</div>
            <div className="font-mono text-[11px] mt-0.5">Generated: {generationDate}</div>
          </div>
        </div>

        {/* 4 Core Action Quadrants */}
        <div className="grid grid-cols-1 md:grid-cols-2 gap-3.5">
          <PlanQuadrantCard
            icon={HeartPulse}
            title="1. Respiratory Triage & Emergency Protocol"
            color="rose"
            items={[
              'Keep prescription bronchodilator / reliever inhalers next to vulnerable family beds.',
              'Administer inhalers with a spacer chamber for maximum deep alveolar deposition.',
              'Maintain warm hydration (herbal tea, warm water) to soothe airway mucosa.',
              'Emergency Red Flags: Chest retractions, unable to finish full sentences, blue lips ➔ Call Emergency Helpline immediately.',
            ]}
          />

          <PlanQuadrantCard
            icon={Home}
            title="2. Clean Air Sanctuary Bedroom Setup"
            color="cyan"
            items={[
              'Designate one bedroom as the sealed sanctuary for sleeping (where children/seniors sleep).',
              'Slide a twin foam draft-blocker under the bedroom door; seal window frames with EPDM rubber.',
              'Run Corsi-Rosenthal box or HEPA unit continuously on Medium/High.',
              'Strictly NO dry sweeping, burning candles, or mosquito coils inside this room.',
            ]}
          />

          <PlanQuadrantCard
            icon={Clock}
            title="3. Diurnal Inversion Timing Rules"
            color="amber"
            items={[
              <><strong>06:00 – 09:30 AM (Morning Inversion):</strong> STRICT LOCKDOWN. No morning walks, jogging, or window opening.</>,
              <><strong>12:30 – 15:30 PM (Golden Solar Window):</strong> Boundary layer lifts. Conduct rapid 15-min flush ventilation & essential errands.</>,
              <><strong>20:30 – 23:30 PM (Night Inversion):</strong> Seal doors, turn purifiers to sleep mode, eliminate outdoor evening exposure.</>,
            ]}
          />

          <PlanQuadrantCard
            icon={Shield}
            title="4. Masking & Outdoor Transit Rules"
            color="emerald"
            items={[
              'Wear certified N95 / FFP2 / KF94 respirators. Ensure metal noseband is molded with two hands.',
              <>In personal vehicle: Keep windows up and turn AC to <strong>Recirculation Mode</strong> at all times.</>,
              'Avoid standing directly behind idling diesel buses or trucks at road crossings.',
              'Upon returning home: Wash face and hands immediately to remove settled particulate soot.',
            ]}
          />
        </div>

        {/* Readiness Checklist */}
        <div className="p-4 rounded-xl border border-slate-200 print:border-gray-400 bg-slate-50 print:bg-white space-y-2">
          <h3 className="text-xs font-bold uppercase tracking-wider text-slate-800 print:text-black">
            Household Readiness Checklist
          </h3>
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-2 text-xs">
            {routine.emergencyChecklist.map((item, idx) => (
              <div key={idx} className="flex items-center gap-2 text-slate-700 print:text-black">
                <span className="w-3.5 h-3.5 border border-slate-400 print:border-black rounded shrink-0 inline-block bg-white" />
                <span>{item}</span>
              </div>
            ))}
          </div>
        </div>

        {/* Emergency Contacts Bar */}
        <EmergencyContactsBar />
      </div>
    </div>
  )
}
