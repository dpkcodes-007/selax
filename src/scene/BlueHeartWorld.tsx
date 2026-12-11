import { useFrame } from '@react-three/fiber'
import type { MotionValue } from 'framer-motion'
import { useRef } from 'react'
import * as THREE from 'three'
import type { HeartMemory } from '../data/memories'
import { BlueStarfield } from './BlueStarfield'
import { CameraRig } from './CameraRig'
import { CenterBlueHeart } from './CenterBlueHeart'
import type { FinalePhase } from './finaleTypes'
import { FloatingMiniHearts } from './FloatingMiniHearts'
import { HeartConfetti } from './HeartConfetti'
import { OceanFloor } from './OceanFloor'
import { ParticleHeart } from './ParticleHeart'

interface BlueHeartWorldProps {
  selectedMemory: HeartMemory | null
  finalePhase: FinalePhase
  isCompactViewport: boolean
  mergeProgress: MotionValue<number>
  expandProgress: MotionValue<number>
  particleHeartProgress: MotionValue<number>
  onSelectMemory: (memory: HeartMemory) => void
  onZoomComplete: () => void
  onCenterHeartClick: () => void
}

const DAY_FOG_COLOR = new THREE.Color('#061a38')
const NIGHT_FOG_COLOR = new THREE.Color('#02081a')

function AtmosphereFog({ isFinale }: { isFinale: boolean }) {
  const fogRef = useRef<THREE.Fog>(null)

  useFrame((_, delta) => {
    const fog = fogRef.current
    if (!fog) return

    const targetColor = isFinale ? NIGHT_FOG_COLOR : DAY_FOG_COLOR
    const targetFar = isFinale ? 65 : 42
    const t = Math.min(1, delta * 2.2)

    fog.color.lerp(targetColor, t)
    fog.far += (targetFar - fog.far) * t
  })

  return <fog ref={fogRef} attach="fog" args={['#061a38', 9, 42]} />
}

/**
 * Main 3D scene root combining starfield, interactive hearts, reflective ocean floor,
 * finale particle effects, and responsive camera navigation.
 */
export function BlueHeartWorld({
  selectedMemory,
  finalePhase,
  isCompactViewport,
  mergeProgress,
  expandProgress,
  particleHeartProgress,
  onSelectMemory,
  onZoomComplete,
  onCenterHeartClick,
}: BlueHeartWorldProps) {
  const isFinale = finalePhase === 'finale'

  return (
    <>
      <AtmosphereFog isFinale={isFinale} />

      <ambientLight intensity={isFinale ? 0.35 : 0.45} color="#7dd3fc" />
      <hemisphereLight args={['#38bdf8', '#020617', isFinale ? 0.5 : 0.65]} />
      <directionalLight position={[6, 12, 8]} intensity={0.85} color="#bae6fd" />
      <directionalLight position={[-8, 6, -6]} intensity={0.4} color="#0284c7" />

      <BlueStarfield
        count={isCompactViewport ? 850 : 1100}
        isFinale={isFinale}
      />
      <CenterBlueHeart
        finalePhase={finalePhase}
        expandProgress={expandProgress}
        onHeartClick={onCenterHeartClick}
      />
      <FloatingMiniHearts
        selectedMemoryId={selectedMemory?.id ?? null}
        finalePhase={finalePhase}
        mergeProgress={mergeProgress}
        onSelectMemory={onSelectMemory}
      />
      <ParticleHeart
        visible={isFinale}
        progress={particleHeartProgress}
        count={isCompactViewport ? 2000 : 2600}
      />
      <HeartConfetti
        visible={isFinale}
        progress={particleHeartProgress}
        count={isCompactViewport ? 60 : 90}
      />
      <OceanFloor resolution={isCompactViewport ? 256 : 512} />

      <CameraRig
        selectedMemory={selectedMemory}
        finalePhase={finalePhase}
        onZoomComplete={onZoomComplete}
      />
    </>
  )
}
