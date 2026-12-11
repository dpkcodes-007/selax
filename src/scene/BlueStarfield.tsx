import { useFrame } from '@react-three/fiber'
import { useEffect, useMemo, useRef } from 'react'
import * as THREE from 'three'

interface BlueStarfieldProps {
  count?: number
  isFinale?: boolean
}

const STAR_PALETTE = [
  new THREE.Color('#e0f2fe'),
  new THREE.Color('#7dd3fc'),
  new THREE.Color('#38bdf8'),
  new THREE.Color('#22d3ee'),
  new THREE.Color('#93c5fd'),
]

function createStarSpriteTexture(): THREE.CanvasTexture {
  const size = 64
  const canvas = document.createElement('canvas')
  canvas.width = size
  canvas.height = size

  const ctx = canvas.getContext('2d')
  if (ctx) {
    const center = size / 2
    const gradient = ctx.createRadialGradient(center, center, 0, center, center, center)
    gradient.addColorStop(0, 'rgba(255, 255, 255, 1)')
    gradient.addColorStop(0.25, 'rgba(186, 230, 253, 0.85)')
    gradient.addColorStop(0.6, 'rgba(56, 189, 248, 0.25)')
    gradient.addColorStop(1, 'rgba(56, 189, 248, 0)')

    ctx.fillStyle = gradient
    ctx.fillRect(0, 0, size, size)
  }

  const texture = new THREE.CanvasTexture(canvas)
  texture.needsUpdate = true
  return texture
}

function createSeededRandom(seed: number) {
  let s = seed >>> 0
  return () => {
    s = (s + 0x6d2b79f5) | 0
    let t = Math.imul(s ^ (s >>> 15), 1 | s)
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296
  }
}

export function BlueStarfield({ count = 1100, isFinale = false }: BlueStarfieldProps) {
  const pointsRef = useRef<THREE.Points>(null)
  const materialRef = useRef<THREE.PointsMaterial>(null)

  const spriteTexture = useMemo(() => createStarSpriteTexture(), [])

  const { geometry, speeds } = useMemo(() => {
    const rand = createSeededRandom(12122026)
    const positions = new Float32Array(count * 3)
    const colors = new Float32Array(count * 3)
    const driftSpeeds = new Float32Array(count)

    for (let i = 0; i < count; i++) {
      const radius = 3.5 + rand() * 28
      const theta = rand() * Math.PI * 2
      const x = Math.cos(theta) * radius
      const z = Math.sin(theta) * radius
      const y = -0.2 + rand() * 22

      const i3 = i * 3
      positions[i3] = x
      positions[i3 + 1] = y
      positions[i3 + 2] = z

      const color = STAR_PALETTE[Math.floor(rand() * STAR_PALETTE.length)]
      colors[i3] = color.r
      colors[i3 + 1] = color.g
      colors[i3 + 2] = color.b

      driftSpeeds[i] = 0.08 + rand() * 0.16
    }

    const bufferGeometry = new THREE.BufferGeometry()
    bufferGeometry.setAttribute('position', new THREE.BufferAttribute(positions, 3))
    bufferGeometry.setAttribute('color', new THREE.BufferAttribute(colors, 3))

    return { geometry: bufferGeometry, speeds: driftSpeeds }
  }, [count])

  useEffect(() => {
    return () => {
      geometry.dispose()
      spriteTexture.dispose()
    }
  }, [geometry, spriteTexture])

  useFrame((state, delta) => {
    const points = pointsRef.current
    if (!points) return

    const posAttr = points.geometry.getAttribute('position') as THREE.BufferAttribute
    const array = posAttr.array as Float32Array
    const elapsed = state.clock.elapsedTime

    for (let i = 0; i < count; i++) {
      const i3 = i * 3
      array[i3 + 1] += speeds[i] * delta
      array[i3] += Math.sin(elapsed * 0.25 + i) * 0.0012

      if (array[i3 + 1] > 21.8) {
        array[i3 + 1] = -0.2
      }
    }

    posAttr.needsUpdate = true
    points.rotation.y += delta * (isFinale ? 0.022 : 0.014)

    if (materialRef.current) {
      const targetSize = isFinale ? 0.25 : 0.18
      const targetOpacity = isFinale ? 1 : 0.88
      materialRef.current.size += (targetSize - materialRef.current.size) * Math.min(1, delta * 2.5)
      materialRef.current.opacity +=
        (targetOpacity - materialRef.current.opacity) * Math.min(1, delta * 2.5)
    }
  })

  return (
    <points ref={pointsRef} geometry={geometry} frustumCulled={false}>
      <pointsMaterial
        ref={materialRef}
        map={spriteTexture}
        size={0.18}
        sizeAttenuation
        transparent
        opacity={0.88}
        vertexColors
        depthWrite={false}
        blending={THREE.AdditiveBlending}
      />
    </points>
  )
}
