import { useEffect, useState } from 'react'
import { Command } from 'cmdk'
import { useNavigate } from 'react-router-dom'
import { LayoutGrid, Bot, Boxes, MapPinned, Search } from 'lucide-react'
import { useZones } from '@/hooks/useZones'
import { useAppStore } from '@/store/useAppStore'
import { getRiskBand } from '@/lib/risk'

const PAGES = [
  { to: '/dashboard', label: 'Risk Map', icon: LayoutGrid },
  { to: '/agent', label: 'Agent Monitor', icon: Bot },
  { to: '/allocation', label: 'Resource Allocation', icon: Boxes },
]

export function CommandPalette() {
  const [open, setOpen] = useState(false)
  const navigate = useNavigate()
  const setActiveDistrict = useAppStore((s) => s.setActiveDistrict)
  const { data } = useZones()

  useEffect(() => {
    const onKeyDown = (e: KeyboardEvent) => {
      if ((e.metaKey || e.ctrlKey) && e.key.toLowerCase() === 'k') {
        e.preventDefault()
        setOpen((v) => !v)
      }
      if (e.key === 'Escape') setOpen(false)
    }
    document.addEventListener('keydown', onKeyDown)
    return () => document.removeEventListener('keydown', onKeyDown)
  }, [])

  const goToPage = (to: string) => {
    navigate(to)
    setOpen(false)
  }

  const goToDistrict = (zoneId: string) => {
    setActiveDistrict(zoneId)
    navigate('/dashboard')
    setOpen(false)
  }

  if (!open) return null

  return (
    <div
      className="fixed inset-0 z-[60] flex items-start justify-center bg-black/60 pt-[15vh]"
      onClick={() => setOpen(false)}
    >
      <div className="w-full max-w-lg px-4" onClick={(e) => e.stopPropagation()}>
        <Command
          label="Command palette"
          className="glass-panel overflow-hidden rounded-xl"
          shouldFilter={true}
        >
          <div className="flex items-center gap-2 border-b border-base-600/50 px-4">
            <Search size={16} className="text-base-400" aria-hidden="true" />
            <Command.Input
              autoFocus
              placeholder="Jump to a page or district…"
              className="min-h-[48px] flex-1 bg-transparent text-sm text-base-100 outline-none placeholder:text-base-500"
            />
            <kbd className="mono-data rounded border border-base-600/60 px-1.5 py-0.5 text-[10px] text-base-500">
              Esc
            </kbd>
          </div>
          <Command.List className="scrollbar-thin max-h-[50vh] overflow-y-auto p-2">
            <Command.Empty className="px-3 py-6 text-center text-sm text-base-500">No results found.</Command.Empty>

            <Command.Group heading="Pages" className="mb-1 [&_[cmdk-group-heading]]:px-2 [&_[cmdk-group-heading]]:py-1.5 [&_[cmdk-group-heading]]:text-[11px] [&_[cmdk-group-heading]]:uppercase [&_[cmdk-group-heading]]:tracking-wide [&_[cmdk-group-heading]]:text-base-500">
              {PAGES.map(({ to, label, icon: Icon }) => (
                <Command.Item
                  key={to}
                  value={label}
                  onSelect={() => goToPage(to)}
                  className="flex min-h-[40px] cursor-pointer items-center gap-2.5 rounded-md px-3 text-sm text-base-200 data-[selected=true]:bg-accent-500/15 data-[selected=true]:text-accent-500"
                >
                  <Icon size={16} aria-hidden="true" />
                  {label}
                </Command.Item>
              ))}
            </Command.Group>

            {data && data.features.length > 0 && (
              <Command.Group heading="Districts" className="[&_[cmdk-group-heading]]:px-2 [&_[cmdk-group-heading]]:py-1.5 [&_[cmdk-group-heading]]:text-[11px] [&_[cmdk-group-heading]]:uppercase [&_[cmdk-group-heading]]:tracking-wide [&_[cmdk-group-heading]]:text-base-500">
                {data.features.map((f) => {
                  const band = getRiskBand(f.properties.current_risk)
                  return (
                    <Command.Item
                      key={f.properties.zone_id}
                      value={f.properties.zone_id}
                      onSelect={() => goToDistrict(f.properties.zone_id)}
                      className="flex min-h-[40px] cursor-pointer items-center justify-between gap-2.5 rounded-md px-3 text-sm text-base-200 data-[selected=true]:bg-accent-500/15 data-[selected=true]:text-accent-500"
                    >
                      <span className="flex items-center gap-2.5">
                        <MapPinned size={16} aria-hidden="true" />
                        {f.properties.zone_id}
                      </span>
                      <span className={`text-xs ${band.textClass}`}>{band.label}</span>
                    </Command.Item>
                  )
                })}
              </Command.Group>
            )}
          </Command.List>
        </Command>
      </div>
    </div>
  )
}
