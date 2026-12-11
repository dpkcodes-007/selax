import { useFrame, type ThreeEvent } from '@react-three/fiber'
import type { MotionValue } from 'framer-motion'
import { useEffect, useMemo, useRef, useState } from 'react'
import type { Group, MeshStandardMaterial, PointLight } from 'three'
import { HEART_MEMORIES, type HeartMemory } from '../data/memories'
import type { FinalePhase } from './finaleTypes'
import { createHeartGeometry } from './heartGeometry'

interface FloatingMiniHeartsProps {
  selectedMemoryId: string | null
  finalePhase: FinalePhase
  mergeProgress: MotionValue<number>
  onSelectMemory: (memory: HeartMemory) => void
}

const CENTER_TARGET: [number, number, number] = [0, 2.35, 0]

export function FloatingMiniHearts({
  selectedMemoryId,
  finalePhase,
  mergeProgress,
  onSelectMemory,
}: FloatingMiniHeartsProps) {
  const groupRefs = useRef<(Group | null)[]>([])
  const materialRefs = useRef<(MeshStandardMaterial | null)[]>([])
  const lightRefs = useRef<(PointLight | null)[]>([])
  const [hoveredId, setHoveredId] = useState<string | null>(null)

  const geometry = useMemo(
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

  useEffect(() => {
    return () => {
      geometry.dispose()
      document.body.style.cursor = 'auto'
    }
  }, [geometry])

  useFrame((state, delta) => {
    const t = state.clock.elapsedTime
    const merge = mergeProgress.get()

    for (let i = 0; i < HEART_MEMORIES.length; i++) {
      const group = groupRefs.current[i]
      if (!group) continue

      const cfg = HEART_MEMORIES[i]
      const isHovered = finalePhase === 'idle' && hoveredId === cfg.id
      const isSelected = finalePhase === 'idle' && selectedMemoryId === cfg.id

      const bobY = Math.sin(t * cfg.bobSpeed + cfg.phase) * 0.2 * (1 - merge)
      const angle = merge * Math.PI * 1.35
      const arcLift = Math.sin(merge * Math.PI) * 0.75

      // Interpolate from scattered position into central heart with a soft spiral arc
      const baseX = cfg.position[0] + (CENTER_TARGET[0] - cfg.position[0]) * merge
      const baseY = cfg.position[1] + bobY + (CENTER_TARGET[1] - cfg.position[1]) * merge + arcLift
      const baseZ = cfg.position[2] + (CENTER_TARGET[2] - cfg.position[2]) * merge

      const cosA = Math.cos(angle * 0.35)
      const sinA = Math.sin(angle * 0.35)
      const swirlRadius = (1 - merge) * merge * 1.4
      group.position.set(
        baseX + cosA * swirlRadius - sinA * swirlRadius,
        baseY,
        baseZ + sinA * swirlRadius + cosA * swirlRadius,
      )

      group.rotation.y += delta * (cfg.spinSpeed + merge * 2.2)

      const pulse = 1 + Math.sin(t * 1.6 + cfg.phase) * 0.05
      const interactiveScale = isSelected ? 1.18 : isHovered ? 1.16 : 1
      const mergeScale = Math.max(0.01, 1 - merge * 0.85)
      group.scale.setScalar(cfg.scale * pulse * interactiveScale * mergeScale)

      const mat = materialRefs.current[i]
      if (mat) {
        mat.opacity = 0.92 * (1 - Math.max(0, (merge - 0.7) / 0.3))
        mat.emissiveIntensity =
          (isSelected ? 1.85 : isHovered ? 1.65 : 1.25) + merge * 1.4
      }

      const light = lightRefs.current[i]
      if (light) {
        light.intensity = (isSelected ? 2.4 : isHovered ? 2.1 : 1.6) * (1 - merge)
      }
    }
  })

  const handlePointerOver = (e: ThreeEvent<PointerEvent>, id: string) => {
    if (finalePhase !== 'idle') return
    e.stopPropagation()
    setHoveredId(id)
    document.body.style.cursor = 'pointer'
  }

  const handlePointerOut = (id: string) => {
    setHoveredId((prev) => (prev === id ? null : prev))
    document.body.style.cursor = 'auto'
  }

  const handleClick = (e: ThreeEvent<MouseEvent>, memory: HeartMemory) => {
    if (finalePhase !== 'idle') return
    e.stopPropagation()
    setHoveredId(null)
    document.body.style.cursor = 'auto'
    onSelectMemory(memory)
  }

  const isVisible = finalePhase === 'idle' || finalePhase === 'merging'

  return (
    <group visible={isVisible}>
      {HEART_MEMORIES.map((heart, idx) => (
        <group
          key={heart.id}
          ref={(el) => {
            groupRefs.current[idx] = el
          }}
          position={heart.position}
          scale={heart.scale}
        >
          <mesh
            onClick={(e) => handleClick(e, heart)}
            onPointerOver={(e) => handlePointerOver(e, heart.id)}
            onPointerOut={() => handlePointerOut(heart.id)}
          >
            <sphereGeometry args={[2.0, 12, 12]} />
            <meshBasicMaterial transparent opacity={0} depthWrite={false} />
          </mesh>

          <mesh geometry={geometry}>
            <meshStandardMaterial
              ref={(el) => {
                materialRefs.current[idx] = el
              }}
              color={heart.color}
              emissive={heart.emissive}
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
            color={heart.lightColor}
            intensity={1.6}
            distance={7.5}
            decay={2}
          />
        </group>
      ))}
    </group>
  )
}
