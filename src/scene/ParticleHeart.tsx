import { useFrame } from '@react-three/fiber'
import type { MotionValue } from 'framer-motion'
import { useEffect, useMemo, useRef } from 'react'
import * as THREE from 'three'

interface ParticleHeartProps {
  visible: boolean
  progress: MotionValue<number>
  count?: number
}

const HEART_COLORS = [
  new THREE.Color('#e0f2fe'),
  new THREE.Color('#7dd3fc'),
  new THREE.Color('#38bdf8'),
  new THREE.Color('#22d3ee'),
  new THREE.Color('#60a5fa'),
]

function createSeededRandom(seed: number) {
  let s = seed >>> 0
  return () => {
    s = (s + 0x6d2b79f5) | 0
    let t = Math.imul(s ^ (s >>> 15), 1 | s)
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296
  }
}

function createGlowTexture(): THREE.CanvasTexture {
  const size = 64
  const canvas = document.createElement('canvas')
  canvas.width = size
  canvas.height = size

  const ctx = canvas.getContext('2d')
  if (ctx) {
    const c = size / 2
    const grad = ctx.createRadialGradient(c, c, 0, c, c, c)
    grad.addColorStop(0, 'rgba(255, 255, 255, 1)')
    grad.addColorStop(0.28, 'rgba(125, 211, 252, 0.9)')
    grad.addColorStop(0.65, 'rgba(14, 165, 233, 0.3)')
    grad.addColorStop(1, 'rgba(14, 165, 233, 0)')
    ctx.fillStyle = grad
    ctx.fillRect(0, 0, size, size)
  }

  const texture = new THREE.CanvasTexture(canvas)
  texture.needsUpdate = true
  return texture
}

export function ParticleHeart({
  visible,
  progress,
  count = 2600,
}: ParticleHeartProps) {
  const groupRef = useRef<THREE.Group>(null)
  const materialRef = useRef<THREE.PointsMaterial>(null)
  const lightRef = useRef<THREE.PointLight>(null)

  const glowTexture = useMemo(() => createGlowTexture(), [])

  const { geometry, basePositions, phases } = useMemo(() => {
    const rand = createSeededRandom(20261212)
    const positions = new Float32Array(count * 3)
    const base = new Float32Array(count * 3)
    const colors = new Float32Array(count * 3)
    const particlePhases = new Float32Array(count)

    const scale = 0.21

    for (let i = 0; i < count; i++) {
      const t = rand() * Math.PI * 2
      const sinT = Math.sin(t)
      const hx = 16 * sinT * sinT * sinT
      const hy =
        13 * Math.cos(t) -
        5 * Math.cos(2 * t) -
        2 * Math.cos(3 * t) -
        Math.cos(4 * t)

      // Concentrate ~55% of particles near the outline for a crisp silhouette
      const isOutline = i < count * 0.55
      const r = isOutline
        ? 0.84 + 0.16 * Math.pow(rand(), 0.5)
        : Math.pow(rand(), 0.55) * 0.88

      const thickness = Math.sqrt(Math.max(0.06, 1 - r * r * 0.65))
      const zSpread = (rand() * 2 - 1) * 1.15 * thickness

      const x = hx * scale * r
      const y = (hy + 2.2) * scale * r
      const z = zSpread

      const i3 = i * 3
      positions[i3] = x
      positions[i3 + 1] = y
      positions[i3 + 2] = z
      base[i3] = x
      base[i3 + 1] = y
      base[i3 + 2] = z

      const color = HEART_COLORS[Math.floor(rand() * HEART_COLORS.length)]
      colors[i3] = color.r
      colors[i3 + 1] = color.g
      colors[i3 + 2] = color.b

      particlePhases[i] = rand() * Math.PI * 2
    }

    const buffer = new THREE.BufferGeometry()
    buffer.setAttribute('position', new THREE.BufferAttribute(positions, 3))
    buffer.setAttribute('color', new THREE.BufferAttribute(colors, 3))

    return { geometry: buffer, basePositions: base, phases: particlePhases }
  }, [count])

  useEffect(() => {
    return () => {
      geometry.dispose()
      glowTexture.dispose()
    }
  }, [geometry, glowTexture])

  useFrame((state, delta) => {
    if (!visible) return

    const p = progress.get()
    const elapsed = state.clock.elapsedTime
    const breathe = 1 + Math.sin(elapsed * 1.35) * 0.032

    if (groupRef.current) {
      const s = (0.3 + p * 0.72) * breathe
      groupRef.current.scale.setScalar(s)
      groupRef.current.rotation.y += delta * 0.18
      groupRef.current.position.y = 3.25 + Math.sin(elapsed * 0.7) * 0.12
    }

    const posAttr = geometry.getAttribute('position') as THREE.BufferAttribute
    const array = posAttr.array as Float32Array
    for (let i = 0; i < count; i++) {
      const i3 = i * 3
      const ph = phases[i]
      array[i3] = basePositions[i3] + Math.sin(elapsed * 1.2 + ph) * 0.035
      array[i3 + 1] = basePositions[i3 + 1] + Math.cos(elapsed * 1.1 + ph) * 0.035
      array[i3 + 2] = basePositions[i3 + 2] + Math.sin(elapsed * 0.9 + ph) * 0.035
    }
    posAttr.needsUpdate = true

    if (materialRef.current) {
      materialRef.current.opacity = Math.min(0.95, p * 1.05)
      materialRef.current.size = 0.17 + Math.sin(elapsed * 2) * 0.012
    }

    if (lightRef.current) {
      lightRef.current.intensity = p * (9.5 + Math.sin(elapsed * 1.35) * 1.2)
    }
  })

  return (
    <group ref={groupRef} position={[0, 3.25, 0]} visible={visible}>
      <points geometry={geometry} frustumCulled={false}>
        <pointsMaterial
          ref={materialRef}
          map={glowTexture}
          size={0.18}
          sizeAttenuation
          transparent
          opacity={0}
          vertexColors
          depthWrite={false}
          blending={THREE.AdditiveBlending}
        />
      </points>
      <pointLight
        ref={lightRef}
        color="#38bdf8"
        intensity={0}
        distance={26}
        decay={2}
      />
    </group>
  )
}
