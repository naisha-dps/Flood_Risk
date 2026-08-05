import { Canvas } from '@react-three/fiber'
import { TerrainMesh } from '@/components/globe/TerrainMesh'
import { WaterPlane } from '@/components/globe/WaterPlane'
import { MistLayer } from '@/components/globe/MistLayer'

export function TerrainScene({ reducedMotion }: { reducedMotion: boolean }) {
  return (
    <Canvas
      camera={{ position: [0, 2.6, 4.4], fov: 42, near: 0.1, far: 40 }}
      onCreated={({ camera }) => camera.lookAt(0, 0.3, 0)}
      dpr={[1, 1.75]}
      gl={{ antialias: true }}
    >
      <color attach="background" args={['#0a0e17']} />
      <fog attach="fog" args={['#0a0e17', 4, 11]} />
      <ambientLight intensity={0.5} />
      <directionalLight position={[3, 5, 2]} intensity={1.3} color="#cfe0ff" />
      <directionalLight position={[-4, 2, -3]} intensity={0.25} color="#4060a0" />

      <group rotation-y={-0.15}>
        <TerrainMesh />
        <WaterPlane reducedMotion={reducedMotion} />
      </group>

      <MistLayer reducedMotion={reducedMotion} />
    </Canvas>
  )
}
