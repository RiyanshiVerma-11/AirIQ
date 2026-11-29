import React, { useState, useRef, useEffect } from 'react'
import { Sparkles, Send, Trash2 } from 'lucide-react'
import type { AirQualityData, HouseholdProfile } from '../types'
import { useGeminiChat } from '../hooks/useGeminiChat'
import { AURA_PERSONAS, type AuraPersona } from '../services/geminiService'
import { ChatMessageItem } from './chat/ChatMessageItem'
import { QuickPromptsList } from './chat/QuickPromptsList'
import { ApiKeyConfigModal } from './chat/ApiKeyConfigModal'

interface AuraAIChatProps {
  airQualityData: AirQualityData
  profile: HouseholdProfile
  isKeyModalOpen: boolean
  onCloseKeyModal: () => void
  onKeyUpdated: () => void
}

const PERSONA_PROMPTS: Record<AuraPersona, string[]> = {
  general: [
    'My child is coughing at night during this smog alert, what should I do?',
    'How do I build a Corsi-Rosenthal box step by step?',
    'Why is morning smog (6-9 AM) 3x more toxic than midday?',
    'Do indoor houseplants filter PM2.5 or is that a myth?',
    'How do I stop kitchen frying smoke from polluting my living room?',
  ],
  pediatric: [
    'How do I protect my infant’s developing lungs during 400+ AQI?',
    'What is the emergency triage protocol for child asthma attacks in smog?',
    'Should my school-age child wear an N95 or KF94 mask to school?',
    'How do I create an airtight clean-air micro-zone around a crib?',
  ],
  engineering: [
    'Calculate CADR and CFM requirements for a 250 sq. ft. bedroom.',
    'Why does adding a cardboard fan shroud increase clean airflow by 25%?',
    'Can I use MERV-14 instead of MERV-13, or will motor backpressure spike?',
    'What is the pressure drop across 4 pleated filters vs single HEPA?',
  ],
  commute: [
    'How much PM2.5 does in-cabin car AC recirculation block?',
    'What is the best departure window to avoid the morning inversion layer?',
    'How to properly seal an N95 respirator around facial hair or glasses?',
    'How much toxic particulate do I avoid by taking the electric metro vs scooter?',
  ],
  policy: [
    'How do I report illegal open leaf burning in my neighborhood?',
    'What are the legal particulate standards under WHO vs EPA vs NAAQS?',
    'How can our resident association (RWA) enforce dust suppression at construction sites?',
    'What are the emergency GRAP / smog alert stages in major metropolitan areas?',
  ],
}

export const AuraAIChat: React.FC<AuraAIChatProps> = ({
  airQualityData,
  profile,
  isKeyModalOpen,
  onCloseKeyModal,
  onKeyUpdated,
}) => {
  const [inputText, setInputText] = useState('')
  const feedRef = useRef<HTMLDivElement>(null)

  const {
    messages,
    isLoading,
    hasApiKey,
    activePersona,
    setActivePersona,
    sendMessage,
    clearMessages,
    saveApiKey,
    removeApiKey,
    testKey,
    currentKey,
    currentModel,
  } = useGeminiChat(airQualityData, profile)

  useEffect(() => {
    if (messages.length > 1 || isLoading) {
      feedRef.current?.scrollTo({ top: feedRef.current.scrollHeight, behavior: 'smooth' })
    }
  }, [messages, isLoading])

  const handleSend = (text?: string) => {
    const msg = text || inputText
    if (!msg.trim()) return
    sendMessage(msg)
    setInputText('')
  }

  const handleSaveKey = (key: string, model: string) => {
    saveApiKey(key, model)
    onKeyUpdated()
  }

  const handleClearKey = () => {
    removeApiKey()
    onKeyUpdated()
  }

  return (
    <div className="space-y-4 animate-in fade-in duration-200">
      {/* Open Modern Header */}
      <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-3 border-b border-slate-200 pb-4">
        <div className="space-y-1">
          <div className="flex items-center gap-2">
            <Sparkles className="w-5 h-5 text-violet-600" />
            <h1 className="text-2xl sm:text-3xl font-black text-slate-900 tracking-tight">
              Aura CleanAir AI Assistant
            </h1>
          </div>
          <p className="text-xs sm:text-sm text-slate-600">
            Real-time atmospheric intelligence for <strong className="text-slate-900">{airQualityData.location.name}</strong> (AQI {airQualityData.aqi}) tailored to your household.
          </p>
        </div>

        <div className="flex items-center gap-2">
          <span className="text-[10px] px-2.5 py-1 rounded-full font-semibold uppercase bg-violet-50 text-violet-700 border border-violet-200">
            {hasApiKey ? 'Gemini 2.0 Live' : 'Atmospheric Engine'}
          </span>
          <button
            onClick={clearMessages}
            className="p-1.5 rounded-lg text-slate-500 hover:text-slate-900 hover:bg-slate-100 transition-colors text-xs flex items-center gap-1 cursor-pointer"
            title="Reset conversation"
          >
            <Trash2 className="w-3.5 h-3.5" />
            <span className="hidden sm:inline">Clear Chat</span>
          </button>
        </div>
      </div>

      {/* Modern Edge-to-Edge Chat Space */}
      <div className="rounded-2xl border border-slate-200 bg-white shadow-sm flex flex-col h-[calc(100dvh-13rem)] min-h-[480px] md:h-[680px] overflow-hidden">
        {/* Persona Selector Chips */}
        <div className="px-4 py-2.5 border-b border-slate-200 bg-slate-50/80 flex items-center gap-1.5 overflow-x-auto scrollbar-thin">
          <span className="text-[10px] font-bold uppercase tracking-wider text-slate-500 shrink-0 mr-1">Lens:</span>
          {AURA_PERSONAS.map((p) => {
            const isSelected = activePersona === p.id
            return (
              <button
                key={p.id}
                onClick={() => setActivePersona(p.id)}
                className={`px-2.5 py-1 rounded-full text-xs font-semibold whitespace-nowrap transition-all flex items-center gap-1.5 cursor-pointer border ${
                  isSelected
                    ? 'bg-violet-50 text-violet-700 border-violet-300 shadow-xs'
                    : 'bg-white text-slate-600 border-slate-200 hover:bg-slate-100 hover:text-slate-900'
                }`}
                title={p.subtitle}
              >
                <span>{p.icon}</span>
                <span>{p.title}</span>
              </button>
            )
          })}
        </div>

        {/* Message History Feed */}
        <div ref={feedRef} className="flex-1 overflow-y-auto p-4 sm:p-5 space-y-4 bg-slate-50/40">
          {messages.map((msg) => (
            <ChatMessageItem key={msg.id} message={msg} />
          ))}

          {/* Typing Indicator */}
          {isLoading && (
            <div className="flex gap-3 max-w-xl mr-auto">
              <div className="w-7 h-7 rounded-lg bg-gradient-to-tr from-cyan-600 to-indigo-600 flex items-center justify-center shrink-0 text-white">
                <Sparkles className="w-3.5 h-3.5 animate-spin" />
              </div>
              <div className="rounded-2xl p-3.5 bg-white border border-slate-200 text-slate-600 text-xs flex items-center gap-2 shadow-xs">
                <div className="flex gap-1">
                  <span className="w-1.5 h-1.5 rounded-full bg-cyan-500 animate-bounce" />
                  <span className="w-1.5 h-1.5 rounded-full bg-cyan-500 animate-bounce delay-150" />
                  <span className="w-1.5 h-1.5 rounded-full bg-cyan-500 animate-bounce delay-300" />
                </div>
                <span>Aura is calculating atmospheric & respiratory recommendations...</span>
              </div>
            </div>
          )}
        </div>

        {/* Suggested Quick Prompts */}
        <QuickPromptsList
          prompts={PERSONA_PROMPTS[activePersona] || PERSONA_PROMPTS.general}
          onSelectPrompt={(p) => handleSend(p)}
        />

        {/* Message Input Box */}
        <div className="p-3 sm:p-3.5 border-t border-slate-200 bg-white">
          <form
            onSubmit={(e) => {
              e.preventDefault()
              handleSend()
            }}
            className="flex items-center gap-2"
          >
            <input
              type="text"
              value={inputText}
              onChange={(e) => setInputText(e.target.value)}
              placeholder="Ask Aura about severe smog protection, IAQ hacks, or routines..."
              className="flex-1 bg-slate-50 border border-slate-200 rounded-xl px-4 py-2 text-xs sm:text-sm text-slate-900 placeholder-slate-400 focus:outline-none focus:border-cyan-500 focus:bg-white transition-colors"
            />
            <button
              type="submit"
              disabled={isLoading || !inputText.trim()}
              className="px-4 py-2 rounded-xl bg-gradient-to-r from-cyan-600 to-blue-600 hover:from-cyan-500 hover:to-blue-500 text-white font-semibold text-xs sm:text-sm flex items-center gap-1.5 shadow-md shadow-cyan-600/20 disabled:opacity-50 disabled:cursor-not-allowed transition-all cursor-pointer"
            >
              <span>Ask</span>
              <Send className="w-3.5 h-3.5" />
            </button>
          </form>
        </div>
      </div>

      {/* API Key Modal */}
      <ApiKeyConfigModal
        isOpen={isKeyModalOpen}
        currentKey={currentKey}
        currentModel={currentModel}
        onClose={onCloseKeyModal}
        onSave={handleSaveKey}
        onClear={handleClearKey}
        onTest={testKey}
      />
    </div>
  )
}
