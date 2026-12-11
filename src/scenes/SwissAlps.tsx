import { useEffect, useMemo } from 'react'
import * as THREE from 'three'

function ridgeNoise(angle: number, radial: number): number {
  const n1 = 1 - Math.abs(Math.sin(angle * 4.2 + 0.7) * Math.cos(radial * 2.1))
  const n2 = 1 - Math.abs(Math.sin(angle * 9.5 - 1.3 + radial * 1.4))
  const n3 = Math.sin(angle * 17.0 + radial * 3.1) * 0.5 + 0.5
  return n1 * 0.58 + n2 * 0.3 + n3 * 0.12
}

interface MountainRingConfig {
  innerRadius: number
  outerRadius: number
  maxHeight: number
  baseY: number
  seedOffset: number
  snowThreshold: number
  arcSpan: number
}

function buildMountainRingGeometry({
  innerRadius,
  outerRadius,
  maxHeight,
  baseY,
  seedOffset,
  snowThreshold,
  arcSpan,
}: MountainRingConfig): THREE.BufferGeometry {
  const angularSegs = 128
  const radialSegs = 14
  const vertexCount = (angularSegs + 1) * (radialSegs + 1)

  const positions = new Float32Array(vertexCount * 3)
  const colors = new Float32Array(vertexCount * 3)
  const indices: number[] = []

  const rockDark = new THREE.Color('#06152e')
  const rockMid = new THREE.Color('#123463')
  const iceBlue = new THREE.Color('#7dd3fc')
  const snowBright = new THREE.Color('#e0f2fe')
  const tempColor = new THREE.Color()

  for (let a = 0; a <= angularSegs; a++) {
    const u = a / angularSegs
    // Center the mountain range behind the camera (-Z) wrapping around sides
    const theta = -Math.PI * 0.5 + (u - 0.5) * arcSpan

    for (let r = 0; r <= radialSegs; r++) {
      const v = r / radialSegs
      const radius = innerRadius + (outerRadius - innerRadius) * v
      // Envelope keeps shoreline (v=0) and far edge (v=1) grounded cleanly
      const ridgeEnvelope = Math.sin(v * Math.PI)
      const peakWeight = Math.pow(ridgeEnvelope, 0.85)
      const edgeTaper = Math.sin(u * Math.PI)

      const hRaw = ridgeNoise(theta + seedOffset, v * 3.0 + seedOffset)
      const height =
        Math.pow(hRaw, 1.45) * maxHeight * peakWeight * (0.45 + 0.55 * edgeTaper)

      const x = Math.cos(theta) * radius
      const z = Math.sin(theta) * radius
      const y = baseY + height

      const idx = (a * (radialSegs + 1) + r) * 3
      positions[idx] = x
      positions[idx + 1] = y
      positions[idx + 2] = z

      const normH = height / Math.max(0.001, maxHeight)
      if (normH > snowThreshold) {
        const snowMix = Math.min(1, (normH - snowThreshold) / (1 - snowThreshold))
        tempColor.copy(iceBlue).lerp(snowBright, snowMix * 0.85)
      } else {
        const slopeMix = Math.min(1, normH / snowThreshold)
        tempColor.copy(rockDark).lerp(rockMid, slopeMix)
      }

      colors[idx] = tempColor.r
      colors[idx + 1] = tempColor.g
      colors[idx + 2] = tempColor.b
    }
  }

  for (let a = 0; a < angularSegs; a++) {
    for (let r = 0; r < radialSegs; r++) {
      const row1 = a * (radialSegs + 1) + r
      const row2 = (a + 1) * (radialSegs + 1) + r
      indices.push(row1, row2, row1 + 1)
      indices.push(row1 + 1, row2, row2 + 1)
    }
  }

  const geometry = new THREE.BufferGeometry()
  geometry.setAttribute('position', new THREE.BufferAttribute(positions, 3))
  geometry.setAttribute('color', new THREE.BufferAttribute(colors, 3))
  geometry.setIndex(indices)
  geometry.computeVertexNormals()

  return geometry
}

/**
 * 3D snow-covered Swiss Alps mountain ridges ringing the alpine lake horizon.
 */
export function SwissAlps() {
  const { nearRidge, farRidge } = useMemo(() => {
    return {
      nearRidge: buildMountainRingGeometry({
        innerRadius: 23,
        outerRadius: 36,
        maxHeight: 11.5,
        baseY: -0.65,
        seedOffset: 1.4,
        snowThreshold: 0.42,
        arcSpan: Math.PI * 1.65,
      }),
      farRidge: buildMountainRingGeometry({
        innerRadius: 32,
        outerRadius: 48,
        maxHeight: 16.5,
        baseY: -0.75,
        seedOffset: 4.9,
        snowThreshold: 0.36,
        arcSpan: Math.PI * 1.85,
      }),
    }
  }, [])

  useEffect(() => {
    return () => {
      nearRidge.dispose()
      farRidge.dispose()
    }
  }, [nearRidge, farRidge])

  return (
    <group>
      <mesh geometry={farRidge}>
        <meshStandardMaterial
          vertexColors
          flatShading
          roughness={0.85}
          metalness={0.05}
        />
      </mesh>
      <mesh geometry={nearRidge}>
        <meshStandardMaterial
          vertexColors
          flatShading
          roughness={0.78}
          metalness={0.08}
        />
      </mesh>
    </group>
  )
}
