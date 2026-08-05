import { useEffect, useRef, useState } from 'react'
import { animate } from 'framer-motion'

export function AnimatedNumber({
  value,
  decimals = 0,
  durationSec = 0.9,
}: {
  value: number
  decimals?: number
  durationSec?: number
}) {
  const [display, setDisplay] = useState(0)
  const prevValue = useRef(0)

  useEffect(() => {
    const controls = animate(prevValue.current, value, {
      duration: durationSec,
      ease: 'easeOut',
      onUpdate: (v) => setDisplay(v),
    })
    prevValue.current = value
    return () => controls.stop()
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [value])

  return <span className="mono-data tabular-nums">{display.toFixed(decimals)}</span>
}
