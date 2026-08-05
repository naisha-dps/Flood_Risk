import { useMemo } from 'react'
import * as THREE from 'three'

/**
 * Stylized elevation approximation of Kerala's west-to-east profile: flat
 * coastal plains rising into the Western Ghats. Not survey data -- a
 * deliberately simplified heightmap (explicitly allowed by spec) built from a
 * directional ridge gradient plus a few sine octaves for organic variation.
 */
function krlHeight(x: number, y: number) {
  const ridge = Math.pow(Math.max(0, (x + 1) / 2), 1.6)
  const noise =
    Math.sin(x * 4.3 + 1.7) * Math.cos(y * 3.1) * 0.12 +
    Math.sin(x * 9 + y * 7) * 0.05 +
    Math.sin(y * 13 - x * 5) * 0.035
  return ridge * 1.15 + noise - 0.06
}

function heightColor(h: number): THREE.Color {
  const c = new THREE.Color()
  if (h < 0.02) c.setHex(0x0d3d5c)
  else if (h < 0.35) c.setHex(0x2f6b45)
  else if (h < 0.75) c.setHex(0x4a5a3d)
  else if (h < 1.05) c.setHex(0x6b6558)
  else c.setHex(0x9aa5ad)
  return c
}

export function TerrainMesh() {
  const geometry = useMemo(() => {
    const size = 6
    const segments = 140
    const geo = new THREE.PlaneGeometry(size, size, segments, segments)
    const pos = geo.attributes.position
    const colors = new Float32Array(pos.count * 3)
    const color = new THREE.Color()

    for (let i = 0; i < pos.count; i++) {
      const x = pos.getX(i) / (size / 2)
      const y = pos.getY(i) / (size / 2)
      const h = krlHeight(x, y)
      pos.setZ(i, h)
      color.copy(heightColor(h))
      colors[i * 3] = color.r
      colors[i * 3 + 1] = color.g
      colors[i * 3 + 2] = color.b
    }

    geo.setAttribute('color', new THREE.BufferAttribute(colors, 3))
    geo.computeVertexNormals()
    return geo
  }, [])

  return (
    <mesh geometry={geometry} rotation-x={-Math.PI / 2}>
      <meshStandardMaterial vertexColors roughness={0.95} metalness={0} />
    </mesh>
  )
}
