import { NavLink, useLocation, useOutlet } from 'react-router-dom'
import { AnimatePresence, motion } from 'framer-motion'
import { LayoutGrid, Bot, Boxes, MessageSquareText, Radio } from 'lucide-react'
import { useAppStore } from '@/store/useAppStore'
import { ChatPanel } from '@/components/chat/ChatPanel'
import { CommandPalette } from '@/components/ui/CommandPalette'

const NAV_ITEMS = [
  { to: '/dashboard', label: 'Risk Map', icon: LayoutGrid },
  { to: '/agent', label: 'Agent Monitor', icon: Bot },
  { to: '/allocation', label: 'Resource Allocation', icon: Boxes },
]

export function AppShell() {
  const chatOpen = useAppStore((s) => s.chatOpen)
  const toggleChat = useAppStore((s) => s.toggleChat)
  const location = useLocation()
  const outlet = useOutlet()

  return (
    <motion.div
      initial={{ opacity: 0 }}
      animate={{ opacity: 1 }}
      transition={{ duration: 0.5, ease: 'easeOut' }}
      className="relative flex h-screen w-screen flex-col overflow-hidden bg-base-900 text-base-100"
    >
      <div className="ambient-bg" />

      <header className="relative z-10 flex h-16 shrink-0 items-center justify-between border-b border-base-600/60 bg-base-950/80 px-4 backdrop-blur-md sm:px-6">
        <div className="flex items-center gap-2.5">
          <Radio className="text-accent-500" size={22} aria-hidden="true" />
          <div className="flex flex-col leading-tight">
            <span className="font-display text-sm font-semibold tracking-wide text-base-100 sm:text-base">
              Disaster Response Intelligence
            </span>
            <span className="mono-data text-[10px] text-base-400 sm:text-xs">Kerala Command Center</span>
          </div>
        </div>

        <nav className="flex items-center gap-1 sm:gap-2" aria-label="Primary">
          {NAV_ITEMS.map(({ to, label, icon: Icon }) => (
            <NavLink
              key={to}
              to={to}
              className="relative flex min-h-[44px] items-center gap-2 rounded-md px-3 text-sm font-medium"
            >
              {({ isActive }) => (
                <>
                  {isActive && (
                    <motion.span
                      layoutId="nav-active-pill"
                      className="absolute inset-0 rounded-md bg-accent-500/15"
                      transition={{ type: 'spring', stiffness: 380, damping: 32 }}
                    />
                  )}
                  <span
                    className={`relative z-10 flex items-center gap-2 transition-colors duration-200 ${
                      isActive ? 'text-accent-500' : 'text-base-300 hover:text-base-100'
                    }`}
                  >
                    <Icon size={17} aria-hidden="true" />
                    <span className="hidden sm:inline">{label}</span>
                  </span>
                </>
              )}
            </NavLink>
          ))}
          <button
            onClick={toggleChat}
            aria-pressed={chatOpen}
            aria-label="Toggle assistant chat panel"
            className={`flex min-h-[44px] min-w-[44px] items-center justify-center gap-2 rounded-md px-3 text-sm font-medium transition-colors duration-200 ${
              chatOpen ? 'bg-accent-500/15 text-accent-500' : 'text-base-300 hover:bg-base-700/60 hover:text-base-100'
            }`}
          >
            <MessageSquareText size={17} aria-hidden="true" />
            <span className="hidden sm:inline">Assistant</span>
          </button>
        </nav>
      </header>

      <main className="relative z-10 flex-1 overflow-hidden">
        <AnimatePresence mode="wait" initial={false}>
          <motion.div
            key={location.pathname}
            initial={{ opacity: 0, x: 14 }}
            animate={{ opacity: 1, x: 0 }}
            exit={{ opacity: 0, x: -14 }}
            transition={{ duration: 0.22, ease: 'easeOut' }}
            className="absolute inset-0"
          >
            {outlet}
          </motion.div>
        </AnimatePresence>
      </main>

      <ChatPanel />
      <CommandPalette />
    </motion.div>
  )
}
