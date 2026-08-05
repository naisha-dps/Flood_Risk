import { useRef, type RefObject } from 'react'
import { useFrame } from '@react-three/fiber'
import * as THREE from 'three'
import { KERALA_LAT_LON, latLonToVector3 } from '@/components/globe/latLon'
import { backOut, clamp01 } from '@/components/globe/easing'

const MARKER_APPEAR_START = 0.68
const MARKER_APPEAR_END = 0.92

export function KeralaMarker({ progressRef }: { progressRef: RefObject<number> }) {
  const groupRef = useRef<THREE.Group>(null)
  const position = latLonToVector3(...KERALA_LAT_LON, 2.06)
  const outward = position.clone().normalize()
  const quaternion = new THREE.Quaternion().setFromUnitVectors(new THREE.Vector3(0, 1, 0), outward)

  useFrame(() => {
    if (!groupRef.current) return
    const t = clamp01((progressRef.current - MARKER_APPEAR_START) / (MARKER_APPEAR_END - MARKER_APPEAR_START))
    const scale = t <= 0 ? 0 : backOut(t)
    groupRef.current.scale.setScalar(Math.max(0, scale))
  })

  return (
    <group ref={groupRef} position={position} quaternion={quaternion} scale={0}>
      <mesh position={[0, 0.09, 0]}>
        <coneGeometry args={[0.035, 0.14, 12]} />
        <meshStandardMaterial color="#2dd4ff" emissive="#2dd4ff" emissiveIntensity={0.6} />
      </mesh>
      <mesh position={[0, 0.17, 0]}>
        <sphereGeometry args={[0.03, 16, 16]} />
        <meshStandardMaterial color="#e7ecf3" emissive="#2dd4ff" emissiveIntensity={0.8} />
      </mesh>
      <pointLight color="#2dd4ff" intensity={2} distance={0.6} />
    </group>
  )
}
