import { motion } from 'framer-motion'
import { CornerDownRight } from 'lucide-react'

export function FollowUpChips({ prompts, onSelect }: { prompts: string[]; onSelect: (prompt: string) => void }) {
  return (
    <div className="flex flex-wrap gap-1.5 pt-1">
      {prompts.map((prompt, i) => (
        <motion.button
          key={prompt}
          initial={{ opacity: 0, y: 4 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.2, delay: i * 0.08 }}
          onClick={() => onSelect(prompt)}
          className="flex items-center gap-1 rounded-full border border-base-600/60 bg-base-800/50 px-2.5 py-1 text-[10px] text-base-300 transition-colors hover:border-accent-500/40 hover:text-accent-500"
        >
          <CornerDownRight size={10} aria-hidden="true" />
          {prompt}
        </motion.button>
      ))}
    </div>
  )
}
