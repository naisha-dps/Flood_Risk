import * as THREE from 'three'

/** Converts lat/lon (degrees) to a unit direction vector matching three.js SphereGeometry's UV mapping. */
export function latLonToVector3(latDeg: number, lonDeg: number, radius = 1): THREE.Vector3 {
  const phi = (90 - latDeg) * (Math.PI / 180)
  const theta = (lonDeg + 180) * (Math.PI / 180)
  return new THREE.Vector3(
    -radius * Math.sin(phi) * Math.cos(theta),
    radius * Math.cos(phi),
    radius * Math.sin(phi) * Math.sin(theta),
  )
}

export const INDIA_LAT_LON: [number, number] = [22, 78]
export const KERALA_LAT_LON: [number, number] = [10.35, 76.4]
