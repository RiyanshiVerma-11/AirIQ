import React from 'react'

interface QuickPromptsListProps {
  prompts: string[]
  onSelectPrompt: (prompt: string) => void
}

export const QuickPromptsList: React.FC<QuickPromptsListProps> = ({
  prompts,
  onSelectPrompt,
}) => {
  return (
    <div className="px-4 py-2 border-t border-slate-200 bg-slate-50 flex items-center gap-1.5 overflow-x-auto text-xs">
      <span className="text-[11px] text-slate-500 font-semibold whitespace-nowrap mr-1">
        Suggested:
      </span>
      {prompts.map((prompt, i) => (
        <button
          key={i}
          onClick={() => onSelectPrompt(prompt)}
          className="px-2.5 py-1 rounded-lg bg-white hover:bg-cyan-50 text-slate-700 hover:text-cyan-800 border border-slate-200 hover:border-cyan-200 whitespace-nowrap transition-colors text-[11px] cursor-pointer shadow-xs"
        >
          {prompt}
        </button>
      ))}
    </div>
  )
}
