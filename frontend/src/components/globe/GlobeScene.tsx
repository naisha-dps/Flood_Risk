import { Suspense, useRef } from 'react'
import { Canvas } from '@react-three/fiber'
import { Stars } from '@react-three/drei'
import { Earth } from '@/components/globe/Earth'
import { KeralaMarker } from '@/components/globe/KeralaMarker'
import { CameraRig } from '@/components/globe/CameraRig'

const FLIGHT_DURATION_MS = 3200

export function GlobeScene({
  playing,
  onSequenceComplete,
  durationMs = FLIGHT_DURATION_MS,
}: {
  playing: boolean
  onSequenceComplete: () => void
  durationMs?: number
}) {
  const progressRef = useRef(0)

  return (
    <Canvas
      camera={{ position: [2.35, 3.69, 6.7], fov: 45, near: 0.1, far: 100 }}
      dpr={[1, 1.75]}
      gl={{ antialias: true }}
    >
      <color attach="background" args={['#03050a']} />
      <ambientLight intensity={0.55} />
      <directionalLight position={[6, 3, 5]} intensity={1.6} />
      <Stars radius={100} depth={60} count={6000} factor={3.5} saturation={0} fade speed={0.4} />
      <Suspense fallback={null}>
        <Earth />
      </Suspense>
      <KeralaMarker progressRef={progressRef} />
      <CameraRig
        playing={playing}
        durationMs={durationMs}
        progressRef={progressRef}
        onComplete={onSequenceComplete}
      />
    </Canvas>
  )
}

export { FLIGHT_DURATION_MS }
