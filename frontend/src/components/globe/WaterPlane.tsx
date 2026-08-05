import { useMemo, useRef } from 'react'
import { useFrame, type ThreeEvent } from '@react-three/fiber'
import * as THREE from 'three'

const VERTEX = /* glsl */ `
  uniform float uTime;
  uniform vec2 uRippleOrigin;
  uniform float uRippleStart;
  varying vec3 vPos;

  void main() {
    vec3 pos = position;
    float wave = sin(pos.x * 3.0 + uTime * 1.3) * 0.02 + sin(pos.y * 4.0 + uTime * 1.7) * 0.015;

    float d = distance(pos.xy, uRippleOrigin);
    float t = uTime - uRippleStart;
    float ripple = 0.0;
    if (uRippleStart > 0.0 && t > 0.0 && t < 2.5) {
      float ringR = t * 1.6;
      float falloff = exp(-t * 1.2);
      ripple = sin((d - ringR) * 18.0) * falloff * smoothstep(0.28, 0.0, abs(d - ringR));
    }

    pos.z += wave + ripple * 0.09;
    vPos = pos;
    gl_Position = projectionMatrix * modelViewMatrix * vec4(pos, 1.0);
  }
`

const FRAGMENT = /* glsl */ `
  uniform float uTime;
  varying vec3 vPos;

  void main() {
    vec3 shallow = vec3(0.28, 0.62, 0.82);
    vec3 deep = vec3(0.05, 0.22, 0.4);
    float mixVal = 0.5 + 0.5 * sin(vPos.x * 1.4 + uTime * 0.4);
    vec3 color = mix(deep, shallow, mixVal);
    gl_FragColor = vec4(color, 0.42);
  }
`

/** Translucent water plane that slowly rises/recedes (sine loop) and ripples
 * outward from wherever it's clicked -- "watching flood risk breathe." */
export function WaterPlane({ reducedMotion }: { reducedMotion: boolean }) {
  const groupRef = useRef<THREE.Group>(null)
  const meshRef = useRef<THREE.Mesh>(null)
  const materialRef = useRef<THREE.ShaderMaterial>(null)
  const startTimeRef = useRef(performance.now())

  const uniforms = useMemo(
    () => ({
      uTime: { value: 0 },
      uRippleOrigin: { value: new THREE.Vector2(0, 0) },
      uRippleStart: { value: -1 },
    }),
    [],
  )

  useFrame(() => {
    const elapsed = (performance.now() - startTimeRef.current) / 1000
    if (materialRef.current) materialRef.current.uniforms.uTime.value = elapsed
    if (groupRef.current) {
      const rise = reducedMotion ? 0 : Math.sin(elapsed * ((2 * Math.PI) / 9)) * 0.11
      groupRef.current.position.y = 0.12 + rise
    }
  })

  const handleClick = (e: ThreeEvent<MouseEvent>) => {
    if (!meshRef.current || !materialRef.current) return
    const local = meshRef.current.worldToLocal(e.point.clone())
    materialRef.current.uniforms.uRippleOrigin.value.set(local.x, local.y)
    materialRef.current.uniforms.uRippleStart.value = materialRef.current.uniforms.uTime.value
  }

  return (
    <group ref={groupRef}>
      <mesh ref={meshRef} rotation-x={-Math.PI / 2} onClick={handleClick}>
        <planeGeometry args={[6, 6, 110, 110]} />
        <shaderMaterial
          ref={materialRef}
          vertexShader={VERTEX}
          fragmentShader={FRAGMENT}
          uniforms={uniforms}
          transparent
          depthWrite={false}
          side={THREE.DoubleSide}
        />
      </mesh>
    </group>
  )
}
