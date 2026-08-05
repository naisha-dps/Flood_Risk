/** Custom mark for "Sahayak" (Malayalam/Hindi for "helper") -- a shield with a
 * water-ripple motif, so the assistant reads as a designed feature of this
 * specific product rather than a bolted-on generic chat widget. */
export function AssistantAvatar({ size = 28 }: { size?: number }) {
  return (
    <svg width={size} height={size} viewBox="0 0 32 32" aria-hidden="true">
      <defs>
        <linearGradient id="sahayak-grad" x1="0" y1="0" x2="0" y2="1">
          <stop offset="0%" stopColor="#2dd4ff" />
          <stop offset="100%" stopColor="#0ea5e9" />
        </linearGradient>
      </defs>
      <path
        d="M16 2 L28 7 V15 C28 22.5 22.8 27.8 16 30 C9.2 27.8 4 22.5 4 15 V7 Z"
        fill="url(#sahayak-grad)"
      />
      <path
        d="M9 16 Q12 13 16 16 T23 16"
        fill="none"
        stroke="#05070b"
        strokeWidth={1.6}
        strokeLinecap="round"
        opacity={0.7}
      />
      <path
        d="M9 20 Q12 17.5 16 20 T23 20"
        fill="none"
        stroke="#05070b"
        strokeWidth={1.6}
        strokeLinecap="round"
        opacity={0.45}
      />
    </svg>
  )
}
