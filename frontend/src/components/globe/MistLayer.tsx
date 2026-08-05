import { useMemo, useRef } from 'react'
import { useFrame } from '@react-three/fiber'
import * as THREE from 'three'
import { generateMistTexture } from '@/components/globe/mistTexture'

export function MistLayer({ reducedMotion }: { reducedMotion: boolean }) {
  const materialRef = useRef<THREE.MeshBasicMaterial>(null)
  const texture = useMemo(() => generateMistTexture(), [])

  useFrame((_, delta) => {
    if (reducedMotion) return
    texture.offset.x += delta * 0.008
    texture.offset.y += delta * 0.003
  })

  return (
    <mesh position={[0, 1.4, -1.2]} rotation-x={-0.15}>
      <planeGeometry args={[9, 4]} />
      <meshBasicMaterial
        ref={materialRef}
        map={texture}
        transparent
        opacity={0.5}
        depthWrite={false}
        side={THREE.DoubleSide}
      />
    </mesh>
  )
}
