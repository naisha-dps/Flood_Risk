import { KERALA_DISTRICTS } from '@/lib/keralaDistricts'

/** Lightweight, honest heuristic (no extra LLM call) that surfaces a mentioned
 * district if there is one, otherwise falls back to generally-useful follow-ups. */
export function generateFollowUps(query: string, answer: string): string[] {
  const haystack = `${query} ${answer}`.toLowerCase()
  const district = KERALA_DISTRICTS.find((d) => haystack.includes(d.toLowerCase()))

  if (district) {
    return [`What resources are available in ${district}?`, `What's the current risk level in ${district}?`]
  }
  return ['What should residents prepare in advance?', 'Who do I contact in an emergency?']
}
