import { useRef, type RefObject } from 'react'
import { useFrame, useThree } from '@react-three/fiber'
import * as THREE from 'three'
import { INDIA_LAT_LON, KERALA_LAT_LON, latLonToVector3 } from '@/components/globe/latLon'
import { easeInOutCubic, clamp01 } from '@/components/globe/easing'

const WIDE_DIR = new THREE.Vector3(0.35, 0.55, 1).normalize()
const WIDE_DIST = 8
const INDIA_DIST = 4.4
const KERALA_DIST = 2.7

export function CameraRig({
  playing,
  durationMs,
  progressRef,
  onComplete,
}: {
  playing: boolean
  durationMs: number
  progressRef: RefObject<number>
  onComplete: () => void
}) {
  const { camera } = useThree()
  const startRef = useRef<number | null>(null)
  const wasPlayingRef = useRef(false)
  const completedRef = useRef(false)

  const indiaDir = latLonToVector3(...INDIA_LAT_LON, 1)
  const keralaDir = latLonToVector3(...KERALA_LAT_LON, 1)

  useFrame((state) => {
    if (!playing) {
      wasPlayingRef.current = false
      startRef.current = null
      completedRef.current = false
      progressRef.current = 0
      const idlePos = WIDE_DIR.clone().multiplyScalar(WIDE_DIST)
      camera.position.lerp(idlePos, 0.05)
      camera.lookAt(0, 0, 0)
      return
    }

    if (!wasPlayingRef.current) {
      startRef.current = state.clock.elapsedTime * 1000
      wasPlayingRef.current = true
    }

    const elapsed = state.clock.elapsedTime * 1000 - (startRef.current ?? 0)
    const t = clamp01(elapsed / durationMs)
    progressRef.current = t

    let pos: THREE.Vector3
    if (t < 0.5) {
      const local = easeInOutCubic(t / 0.5)
      const from = WIDE_DIR.clone().multiplyScalar(WIDE_DIST)
      const to = indiaDir.clone().multiplyScalar(INDIA_DIST)
      pos = from.lerp(to, local)
    } else {
      const local = easeInOutCubic((t - 0.5) / 0.5)
      const from = indiaDir.clone().multiplyScalar(INDIA_DIST)
      const to = keralaDir.clone().multiplyScalar(KERALA_DIST)
      pos = from.lerp(to, local)
    }

    camera.position.copy(pos)
    camera.lookAt(0, 0, 0)

    if (t >= 1 && !completedRef.current) {
      completedRef.current = true
      onComplete()
    }
  })

  return null
}
