import { useFrame, type ThreeEvent } from '@react-three/fiber'
import type { MotionValue } from 'framer-motion'
import { useEffect, useMemo, useRef, useState } from 'react'
import * as THREE from 'three'
import { ODYSSEY_MEMORIES, type OdysseyMemory } from '../data/memories'
import { createHeartGeometry } from '../scene/heartGeometry'
import type { OdysseyFinalePhase } from './odysseyFinaleTypes'

interface DerivedMotionSpec {
  phase: number
  bobSpeed: number
  spinSpeed: number
  orbitRadius: number
  orbitSpeed: number
  scale: number
  color: string
  emissive: string
  lightColor: string
}

const DEFAULT_SHADES = [
  { color: '#7dd3fc', emissive: '#0ea5e9', lightColor: '#38bdf8' },
  { color: '#67e8f9', emissive: '#06b6d4', lightColor: '#22d3ee' },
  { color: '#93c5fd', emissive: '#2563eb', lightColor: '#60a5fa' },
  { color: '#a5f3fc', emissive: '#0891b2', lightColor: '#22d3ee' },
  { color: '#bae6fd', emissive: '#0284c7', lightColor: '#7dd3fc' },
]

function getMotionSpec(memory: OdysseyMemory, idx: number): DerivedMotionSpec {
  const shade = DEFAULT_SHADES[idx % DEFAULT_SHADES.length]
  const dir = idx % 2 === 0 ? 1 : -1
  return {
    phase: idx * 1.25 + 0.25,
    bobSpeed: 0.74 + (idx % 4) * 0.08,
    spinSpeed: (0.32 + (idx % 3) * 0.07) * dir,
    orbitRadius: 0.28 + (idx % 3) * 0.06,
    orbitSpeed: (0.26 + (idx % 3) * 0.05) * dir,
    scale: memory.scale ?? 0.3,
    color: memory.color ?? shade.color,
    emissive: memory.emissive ?? shade.emissive,
    lightColor: memory.lightColor ?? shade.lightColor,
  }
}

const TRAIL_POINTS_PER_HEART = 16
const CENTER_TARGET = new THREE.Vector3(0, 2.5, 0)

function createTrailSpriteTexture(): THREE.CanvasTexture {
  const size = 32
  const canvas = document.createElement('canvas')
  canvas.width = size
  canvas.height = size
  const ctx = canvas.getContext('2d')
  if (ctx) {
    const c = size / 2
    const grad = ctx.createRadialGradient(c, c, 0, c, c, c)
    grad.addColorStop(0, 'rgba(224, 242, 254, 1)')
    grad.addColorStop(0.35, 'rgba(56, 189, 248, 0.7)')
    grad.addColorStop(1, 'rgba(56, 189, 248, 0)')
    ctx.fillStyle = grad
    ctx.fillRect(0, 0, size, size)
  }
  const tex = new THREE.CanvasTexture(canvas)
  tex.needsUpdate = true
  return tex
}

function getHeartPosition(
  basePos: [number, number, number],
  spec: DerivedMotionSpec,
  t: number,
  out: THREE.Vector3,
  orbitScale = 1,
  merge = 0,
) {
  const angle = t * spec.orbitSpeed + spec.phase
  const orbX = basePos[0] + Math.cos(angle) * spec.orbitRadius * orbitScale
  const orbY = basePos[1] + Math.sin(t * spec.bobSpeed + spec.phase) * 0.18 * orbitScale
  const orbZ = basePos[2] + Math.sin(angle) * spec.orbitRadius * orbitScale

  if (merge <= 0) {
    out.set(orbX, orbY, orbZ)
    return
  }

  // Smooth synchronized inward spiral flight into the central heart
  const arcLift = Math.sin(merge * Math.PI) * 0.68
  const swirl = Math.sin(merge * Math.PI) * 0.55
  const swirlAngle = spec.phase + merge * Math.PI * 1.4

  out.set(
    orbX + (CENTER_TARGET.x - orbX) * merge + Math.cos(swirlAngle) * swirl,
    orbY + (CENTER_TARGET.y - orbY) * merge + arcLift,
    orbZ + (CENTER_TARGET.z - orbZ) * merge + Math.sin(swirlAngle) * swirl,
  )
}

interface OrbitingMiniHeartsProps {
  selectedMemoryId: string | null
  finalePhase: OdysseyFinalePhase
  mergeProgress: MotionValue<number>
  onSelectMemory: (memory: OdysseyMemory) => void
}

/**
 * Interactive smaller glowing blue hearts driven by ODYSSEY_MEMORIES.
 * Supports memory selection in idle mode, and synchronized inward merging
 * with glowing particle trails during the Grand Finale.
 */
export function OrbitingMiniHearts({
  selectedMemoryId,
  finalePhase,
  mergeProgress,
  onSelectMemory,
}: OrbitingMiniHeartsProps) {
  const groupRefs = useRef<(THREE.Group | null)[]>([])
  const materialRefs = useRef<(THREE.MeshStandardMaterial | null)[]>([])
  const lightRefs = useRef<(THREE.PointLight | null)[]>([])
  const openProgressRefs = useRef<number[]>(ODYSSEY_MEMORIES.map(() => 0))
  const trailPointsRef = useRef<THREE.Points>(null)
  const tempPosRef = useRef(new THREE.Vector3())
  const [hoveredId, setHoveredId] = useState<string | null>(null)

  const motionSpecs = useMemo(
    () => ODYSSEY_MEMORIES.map((mem, idx) => getMotionSpec(mem, idx)),
    [],
  )

  const heartGeometry = useMemo(
    () =>
      createHeartGeometry({
        depth: 0.32,
        bevelSize: 0.12,
        bevelThickness: 0.12,
        bevelSegments: 6,
        curveSegments: 24,
      }),
    [],
  )

  const trailSprite = useMemo(() => createTrailSpriteTexture(), [])

  const trailGeometry = useMemo(() => {
    const total = ODYSSEY_MEMORIES.length * TRAIL_POINTS_PER_HEART
    const positions = new Float32Array(total * 3)
    const colors = new Float32Array(total * 3)
    const color = new THREE.Color()

    for (let h = 0; h < ODYSSEY_MEMORIES.length; h++) {
      color.set(motionSpecs[h].lightColor)
      for (let p = 0; p < TRAIL_POINTS_PER_HEART; p++) {
        const idx = (h * TRAIL_POINTS_PER_HEART + p) * 3
        const fade = 1 - p / TRAIL_POINTS_PER_HEART
        positions[idx] = ODYSSEY_MEMORIES[h].position[0]
        positions[idx + 1] = ODYSSEY_MEMORIES[h].position[1]
        positions[idx + 2] = ODYSSEY_MEMORIES[h].position[2]

        colors[idx] = color.r * fade
        colors[idx + 1] = color.g * fade
        colors[idx + 2] = color.b * fade
      }
    }

    const buffer = new THREE.BufferGeometry()
    buffer.setAttribute('position', new THREE.BufferAttribute(positions, 3))
    buffer.setAttribute('color', new THREE.BufferAttribute(colors, 3))
    return buffer
  }, [motionSpecs])

  useEffect(() => {
    return () => {
      heartGeometry.dispose()
      trailGeometry.dispose()
      trailSprite.dispose()
      document.body.style.cursor = 'auto'
    }
  }, [heartGeometry, trailGeometry, trailSprite])

  useFrame((state, delta) => {
    const t = state.clock.elapsedTime
    const merge = finalePhase === 'idle' ? 0 : mergeProgress.get()
    const temp = tempPosRef.current
    const trailAttr = trailPointsRef.current?.geometry.getAttribute(
      'position',
    ) as THREE.BufferAttribute | undefined
    const trailArr = trailAttr?.array as Float32Array | undefined

    for (let i = 0; i < ODYSSEY_MEMORIES.length; i++) {
      const mem = ODYSSEY_MEMORIES[i]
      const spec = motionSpecs[i]
      const group = groupRefs.current[i]
      const mat = materialRefs.current[i]
      const light = lightRefs.current[i]

      const isHovered =
        finalePhase === 'idle' && hoveredId === mem.id && selectedMemoryId === null
      const isSelected = finalePhase === 'idle' && selectedMemoryId === mem.id

      const targetOpen = isSelected ? 1 : 0
      const currOpen = openProgressRefs.current[i] ?? 0
      const nextOpen = currOpen + (targetOpen - currOpen) * Math.min(1, delta * 4.5)
      openProgressRefs.current[i] = nextOpen

      const orbitScale = (1 - nextOpen * 0.85) * (1 - merge)
      getHeartPosition(mem.position, spec, t, temp, orbitScale, merge)

      if (group) {
        group.position.copy(temp)
        group.rotation.y += delta * (spec.spinSpeed + nextOpen * 1.15 + merge * 2.6)
        const pulse = 1 + Math.sin(t * 1.55 + spec.phase) * 0.05
        const hoverScale = isHovered ? 1.18 : 1
        const openScale = 1 + Math.sin(nextOpen * Math.PI) * 0.28 + nextOpen * 0.22
        const mergeScale = Math.max(0.01, 1 - merge * 0.88)
        group.scale.setScalar(spec.scale * pulse * hoverScale * openScale * mergeScale)
      }

      if (mat) {
        const targetEmissive =
          (isSelected ? 2.45 : isHovered ? 2.1 : 1.25) + merge * 1.8
        mat.emissiveIntensity +=
          (targetEmissive - mat.emissiveIntensity) * Math.min(1, delta * 7)
        mat.opacity = 0.92 * (1 - Math.max(0, (merge - 0.72) / 0.28))
      }

      if (light) {
        const targetLight =
          (isSelected ? 3.2 : isHovered ? 2.6 : 1.55) * (1 - merge)
        light.intensity += (targetLight - light.intensity) * Math.min(1, delta * 7)
      }

      if (trailArr) {
        for (let p = 0; p < TRAIL_POINTS_PER_HEART; p++) {
          const lagT = t - (p + 1) * 0.1
          const pastMerge = Math.max(0, merge - (p + 1) * 0.032)
          const pastOrbitScale = (1 - nextOpen * 0.85) * (1 - pastMerge)
          getHeartPosition(mem.position, spec, lagT, temp, pastOrbitScale, pastMerge)
          const idx = (i * TRAIL_POINTS_PER_HEART + p) * 3
          trailArr[idx] = temp.x
          trailArr[idx + 1] = temp.y - p * 0.01 * (1 - merge)
          trailArr[idx + 2] = temp.z
        }
      }
    }

    if (trailAttr) {
      trailAttr.needsUpdate = true
    }
  })

  const handlePointerOver = (e: ThreeEvent<PointerEvent>, id: string) => {
    if (finalePhase !== 'idle' || selectedMemoryId !== null) return
    e.stopPropagation()
    setHoveredId(id)
    document.body.style.cursor = 'pointer'
  }

  const handlePointerOut = (id: string) => {
    setHoveredId((prev) => (prev === id ? null : prev))
    document.body.style.cursor = 'auto'
  }

  const handleClick = (e: ThreeEvent<MouseEvent>, memory: OdysseyMemory) => {
    if (finalePhase !== 'idle' || selectedMemoryId !== null) return
    e.stopPropagation()
    setHoveredId(null)
    document.body.style.cursor = 'auto'
    onSelectMemory(memory)
  }

  const isVisible = finalePhase === 'idle' || finalePhase === 'merging'

  return (
    <group visible={isVisible}>
      {ODYSSEY_MEMORIES.map((memory, idx) => {
        const spec = motionSpecs[idx]
        return (
          <group
            key={memory.id}
            ref={(el) => {
              groupRefs.current[idx] = el
            }}
            position={memory.position}
            scale={spec.scale}
          >
            <mesh
              onClick={(e) => handleClick(e, memory)}
              onPointerOver={(e) => handlePointerOver(e, memory.id)}
              onPointerOut={() => handlePointerOut(memory.id)}
            >
              <sphereGeometry args={[2.2, 12, 12]} />
              <meshBasicMaterial transparent opacity={0} depthWrite={false} />
            </mesh>

            <mesh geometry={heartGeometry}>
              <meshStandardMaterial
                ref={(el) => {
                  materialRefs.current[idx] = el
                }}
                color={spec.color}
                emissive={spec.emissive}
                emissiveIntensity={1.25}
                roughness={0.2}
                metalness={0.15}
                transparent
                opacity={0.92}
              />
            </mesh>
            <pointLight
              ref={(el) => {
                lightRefs.current[idx] = el
              }}
              color={spec.lightColor}
              intensity={1.55}
              distance={7.5}
              decay={2}
            />
          </group>
        )
      })}

      {/* Glowing particle trails behind each floating/merging heart */}
      <points ref={trailPointsRef} geometry={trailGeometry} frustumCulled={false}>
        <pointsMaterial
          map={trailSprite}
          size={finalePhase === 'merging' ? 0.19 : 0.14}
          sizeAttenuation
          transparent
          opacity={finalePhase === 'merging' ? 0.88 : 0.72}
          vertexColors
          depthWrite={false}
          blending={THREE.AdditiveBlending}
        />
      </points>
    </group>
  )
}
