import { useEffect, useRef } from 'react'
import { useFrame, useLoader } from '@react-three/fiber'
import * as THREE from 'three'

// Fresnel rim glow using the real per-vertex view direction (not a fixed axis),
// so the atmosphere brightens correctly at the horizon regardless of camera angle.
const ATMOSPHERE_VERTEX = /* glsl */ `
  varying vec3 vNormal;
  varying vec3 vViewDir;
  void main() {
    vec4 mvPosition = modelViewMatrix * vec4(position, 1.0);
    vNormal = normalize(normalMatrix * normal);
    vViewDir = normalize(-mvPosition.xyz);
    gl_Position = projectionMatrix * mvPosition;
  }
`

const ATMOSPHERE_FRAGMENT = /* glsl */ `
  varying vec3 vNormal;
  varying vec3 vViewDir;
  void main() {
    float facing = max(dot(vNormal, vViewDir), 0.0);
    float fresnel = pow(1.0 - facing, 3.4);
    vec3 glow = mix(vec3(0.22, 0.5, 1.0), vec3(0.65, 0.88, 1.0), fresnel);
    gl_FragColor = vec4(glow, fresnel * 0.85);
  }
`

const TEXTURE_URLS = [
  '/textures/2k_earth_daymap.jpg',
  '/textures/2k_earth_normal_map.png',
  '/textures/2k_earth_specular_map.png',
  '/textures/2k_earth_clouds.jpg',
]

export function Earth({ autoRotateSpeed = 0.03 }: { autoRotateSpeed?: number }) {
  const earthRef = useRef<THREE.Mesh>(null)
  const cloudsRef = useRef<THREE.Mesh>(null)

  const [dayMap, normalMap, specularMap, cloudsMap] = useLoader(THREE.TextureLoader, TEXTURE_URLS)

  useEffect(() => {
    dayMap.colorSpace = THREE.SRGBColorSpace
    cloudsMap.colorSpace = THREE.SRGBColorSpace
    dayMap.anisotropy = 4
  }, [dayMap, cloudsMap])

  useFrame((_, delta) => {
    if (earthRef.current) earthRef.current.rotation.y += autoRotateSpeed * delta
    if (cloudsRef.current) cloudsRef.current.rotation.y += autoRotateSpeed * 1.6 * delta
  })

  return (
    <group>
      <mesh ref={earthRef}>
        <sphereGeometry args={[2, 96, 96]} />
        <meshPhongMaterial
          map={dayMap}
          normalMap={normalMap}
          specularMap={specularMap}
          specular={new THREE.Color(0x333333)}
          shininess={7}
        />
      </mesh>

      <mesh ref={cloudsRef}>
        <sphereGeometry args={[2.02, 96, 96]} />
        <meshStandardMaterial
          alphaMap={cloudsMap}
          color="#ffffff"
          transparent
          opacity={0.6}
          depthWrite={false}
          roughness={1}
        />
      </mesh>

      <mesh scale={1.06}>
        <sphereGeometry args={[2, 64, 64]} />
        <shaderMaterial
          vertexShader={ATMOSPHERE_VERTEX}
          fragmentShader={ATMOSPHERE_FRAGMENT}
          blending={THREE.AdditiveBlending}
          side={THREE.BackSide}
          transparent
          depthWrite={false}
        />
      </mesh>
    </group>
  )
}
