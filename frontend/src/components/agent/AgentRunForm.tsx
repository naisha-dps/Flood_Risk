import { useState } from 'react'
import { Zap } from 'lucide-react'
import { KERALA_DISTRICTS } from '@/lib/keralaDistricts'
import type { AgentRunRequest } from '@/types/api'

const LANGUAGES = ['English', 'Malayalam', 'Hindi', 'Tamil', 'Kannada']

const fieldClass =
  'min-h-[44px] w-full rounded-md border border-base-600/60 bg-base-800/60 px-3 text-sm text-base-100 outline-none focus:border-accent-500'

export function AgentRunForm({
  onSubmit,
  isPending,
}: {
  onSubmit: (payload: AgentRunRequest) => void
  isPending: boolean
}) {
  const [district, setDistrict] = useState('Wayanad')
  const [jjas, setJjas] = useState(2800)
  const [annual, setAnnual] = useState(3400)
  const [population, setPopulation] = useState(817000)
  const [distanceKm, setDistanceKm] = useState(12.5)
  const [language, setLanguage] = useState('English')

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault()
    onSubmit({
      district_name: district,
      final_jjas: jjas,
      final_annual: annual,
      population,
      distance_km: distanceKm,
      language,
    })
  }

  return (
    <form onSubmit={handleSubmit} className="glass-panel grid grid-cols-1 gap-3 rounded-xl p-4 sm:grid-cols-2 lg:grid-cols-3">
      <div className="flex flex-col gap-1">
        <label htmlFor="agent-district" className="text-xs text-base-400">District</label>
        <input
          id="agent-district"
          list="kerala-districts"
          value={district}
          onChange={(e) => setDistrict(e.target.value)}
          className={fieldClass}
          required
        />
        <datalist id="kerala-districts">
          {KERALA_DISTRICTS.map((d) => (
            <option key={d} value={d} />
          ))}
        </datalist>
      </div>

      <div className="flex flex-col gap-1">
        <label htmlFor="agent-jjas" className="text-xs text-base-400">JJAS rainfall (mm)</label>
        <input
          id="agent-jjas"
          type="number"
          value={jjas}
          onChange={(e) => setJjas(Number(e.target.value))}
          className={fieldClass}
          min={0}
          required
        />
      </div>

      <div className="flex flex-col gap-1">
        <label htmlFor="agent-annual" className="text-xs text-base-400">Annual rainfall (mm)</label>
        <input
          id="agent-annual"
          type="number"
          value={annual}
          onChange={(e) => setAnnual(Number(e.target.value))}
          className={fieldClass}
          min={0}
          required
        />
      </div>

      <div className="flex flex-col gap-1">
        <label htmlFor="agent-population" className="text-xs text-base-400">Population</label>
        <input
          id="agent-population"
          type="number"
          value={population}
          onChange={(e) => setPopulation(Number(e.target.value))}
          className={fieldClass}
          min={0}
          required
        />
      </div>

      <div className="flex flex-col gap-1">
        <label htmlFor="agent-distance" className="text-xs text-base-400">Distance to depot (km)</label>
        <input
          id="agent-distance"
          type="number"
          value={distanceKm}
          onChange={(e) => setDistanceKm(Number(e.target.value))}
          className={fieldClass}
          min={0}
          step={0.1}
          required
        />
      </div>

      <div className="flex flex-col gap-1">
        <label htmlFor="agent-language" className="text-xs text-base-400">Alert language</label>
        <select id="agent-language" value={language} onChange={(e) => setLanguage(e.target.value)} className={fieldClass}>
          {LANGUAGES.map((l) => (
            <option key={l} value={l}>
              {l}
            </option>
          ))}
        </select>
      </div>

      <div className="sm:col-span-2 lg:col-span-3">
        <button
          type="submit"
          disabled={isPending}
          className="flex min-h-[44px] w-full items-center justify-center gap-2 rounded-md bg-accent-500 text-sm font-semibold text-base-950 transition-opacity hover:opacity-90 disabled:opacity-50 sm:w-auto sm:px-6"
        >
          <Zap size={16} aria-hidden="true" />
          {isPending ? 'Orchestrating agents…' : 'Run Agent Orchestration'}
        </button>
      </div>
    </form>
  )
}
