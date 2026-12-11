import { useFrame, type ThreeEvent } from '@react-three/fiber'
import type { MotionValue } from 'framer-motion'
import { useEffect, useMemo, useRef, useState } from 'react'
import * as THREE from 'three'
import type { FinalePhase } from './finaleTypes'
import { createHeartGeometry } from './heartGeometry'

interface CenterBlueHeartProps {
  finalePhase: FinalePhase
  expandProgress: MotionValue<number>
  onHeartClick: () => void
}

/**
 * Large central translucent blue heart.
 * Single-clicking triggers the finale sequence; triple-clicking quickly unlocks
 * the hidden easter egg message.
 */
export function CenterBlueHeart({
  finalePhase,
  expandProgress,
  onHeartClick,
}: CenterBlueHeartProps) {
  const groupRef = useRef<THREE.Group>(null)
  const materialRef = useRef<THREE.MeshPhysicalMaterial>(null)
  const lightRef = useRef<THREE.PointLight>(null)
  const tapBoostRef = useRef(0)
  const [isHovered, setIsHovered] = useState(false)

  const geometry = useMemo(
    () =>
      createHeartGeometry({
        depth: 0.42,
        bevelSize: 0.16,
        bevelThickness: 0.16,
        bevelSegments: 10,
        curveSegments: 36,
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
    const expand = expandProgress.get()
    const pulseSpeed = finalePhase === 'merging' ? 3.2 : 1.4
    const pulse =
      1 + Math.sin(t * pulseSpeed) * 0.045 + Math.sin(t * pulseSpeed * 2) * 0.015
    const hoverBoost = finalePhase === 'idle' && isHovered ? 1.07 : 1

    // Smoothly decay immediate tap-pulse feedback
    if (tapBoostRef.current > 0) {
      tapBoostRef.current = Math.max(0, tapBoostRef.current - delta * 3.5)
    }
    const tapScale = 1 + tapBoostRef.current * 0.1

    if (groupRef.current) {
      groupRef.current.rotation.y += delta * (finalePhase === 'expanding' ? 0.85 : 0.28)
      groupRef.current.position.y = 2.35 + Math.sin(t * 0.75) * 0.18 * (1 - expand)
      const expandedScale = 1.55 + expand * 1.65
      groupRef.current.scale.setScalar(expandedScale * pulse * hoverBoost * tapScale)
    }

    if (materialRef.current) {
      const baseEmissive = finalePhase === 'idle' && isHovered ? 0.72 : 0.45
      const mergeBoost = finalePhase === 'merging' ? 0.45 : 0
      materialRef.current.emissiveIntensity =
        baseEmissive + mergeBoost + expand * 2.8 + tapBoostRef.current * 0.45

      if (finalePhase === 'expanding') {
        const fade = expand > 0.65 ? Math.max(0, 1 - (expand - 0.65) / 0.35) : 1
        materialRef.current.opacity = (0.76 + Math.min(0.2, expand * 0.25)) * fade
      } else {
        materialRef.current.opacity = 0.76
      }
    }

    if (lightRef.current) {
      const baseIntensity = finalePhase === 'idle' && isHovered ? 5.4 : 4.2
      const fadeLight =
        finalePhase === 'expanding' && expand > 0.75
          ? Math.max(0, 1 - (expand - 0.75) / 0.25)
          : 1
      lightRef.current.intensity =
        (baseIntensity + Math.sin(t * 1.4) * 0.65 + expand * 16 + tapBoostRef.current * 2) *
        fadeLight
    }
  })

  const handleClick = (e: ThreeEvent<MouseEvent>) => {
    if (finalePhase !== 'idle') return
    e.stopPropagation()
    tapBoostRef.current = 1
    onHeartClick()
  }

  const handlePointerOver = (e: ThreeEvent<PointerEvent>) => {
    if (finalePhase !== 'idle') return
    e.stopPropagation()
    setIsHovered(true)
    document.body.style.cursor = 'pointer'
  }

  const handlePointerOut = () => {
    setIsHovered(false)
    document.body.style.cursor = 'auto'
  }

  return (
    <group
      ref={groupRef}
      position={[0, 2.35, 0]}
      scale={1.55}
      visible={finalePhase !== 'finale'}
    >
      <mesh
        geometry={geometry}
        onClick={handleClick}
        onPointerOver={handlePointerOver}
        onPointerOut={handlePointerOut}
      >
        <meshPhysicalMaterial
          ref={materialRef}
          color="#38bdf8"
          emissive="#0284c7"
          emissiveIntensity={0.45}
          transparent
          opacity={0.76}
          roughness={0.12}
          metalness={0.08}
          clearcoat={1}
          clearcoatRoughness={0.08}
          ior={1.45}
          reflectivity={0.9}
        />
      </mesh>
      <pointLight
        ref={lightRef}
        color="#38bdf8"
        intensity={4.2}
        distance={18}
        decay={2}
      />
    </group>
  )
}
