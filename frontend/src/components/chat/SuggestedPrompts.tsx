import { motion } from 'framer-motion'

const PROMPTS = [
  'What is the evacuation protocol for high-risk districts?',
  'What should residents do during a flood warning?',
  'What are the emergency helpline numbers?',
]

export function SuggestedPrompts({ onSelect }: { onSelect: (prompt: string) => void }) {
  return (
    <div className="flex flex-col items-center gap-2 pt-6">
      <p className="text-center text-xs text-base-500">Ask about evacuation procedures, SOPs, or past incident reports.</p>
      <div className="flex flex-wrap justify-center gap-1.5 px-2">
        {PROMPTS.map((prompt, i) => (
          <motion.button
            key={prompt}
            initial={{ opacity: 0, y: 6 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.25, delay: 0.1 + i * 0.08 }}
            onClick={() => onSelect(prompt)}
            className="rounded-full border border-base-600/60 bg-base-800/60 px-3 py-1.5 text-[11px] text-base-300 transition-colors hover:border-accent-500/40 hover:text-accent-500"
          >
            {prompt}
          </motion.button>
        ))}
      </div>
    </div>
  )
}
