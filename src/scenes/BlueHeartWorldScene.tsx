import { useFrame } from '@react-three/fiber'
import type { MotionValue } from 'framer-motion'
import { useRef } from 'react'
import * as THREE from 'three'
import type { OdysseyMemory } from '../data/memories'
import { AlpineButterflies } from './AlpineButterflies'
import { AlpineLake } from './AlpineLake'
import { AuroraBorealis } from './AuroraBorealis'
import { CentralOdysseyHeart } from './CentralOdysseyHeart'
import { OdysseyCameraRig } from './OdysseyCameraRig'
import type { OdysseyFinalePhase } from './odysseyFinaleTypes'
import { OdysseyHeartConfetti } from './OdysseyHeartConfetti'
import { OdysseyParticleHeart } from './OdysseyParticleHeart'
import { OrbitingMiniHearts } from './OrbitingMiniHearts'
import { StarrySkyParticles } from './StarrySkyParticles'
import { SwissAlps } from './SwissAlps'

interface BlueHeartWorldSceneProps {
  isMobile: boolean
  selectedMemory: OdysseyMemory | null
  finalePhase: OdysseyFinalePhase
  showConfetti: boolean
  mergeProgress: MotionValue<number>
  transformProgress: MotionValue<number>
  particleHeartProgress: MotionValue<number>
  onSelectMemory: (memory: OdysseyMemory) => void
  onZoomComplete: () => void
  onTripleClickSecret: () => void
}

const DAY_FOG_COLOR = new THREE.Color('#051633')
const NIGHT_FOG_COLOR = new THREE.Color('#020718')

function AtmosphereController({ isDarkened }: { isDarkened: boolean }) {
  const fogRef = useRef<THREE.Fog>(null)
  const ambientRef = useRef<THREE.AmbientLight>(null)
  const hemiRef = useRef<THREE.HemisphereLight>(null)

  useFrame((_, delta) => {
    const k = Math.min(1, delta * 2.2)

    if (fogRef.current) {
      fogRef.current.color.lerp(isDarkened ? NIGHT_FOG_COLOR : DAY_FOG_COLOR, k)
      const targetFar = isDarkened ? 68 : 54
      fogRef.current.far += (targetFar - fogRef.current.far) * k
    }

    if (ambientRef.current) {
      const targetAmp = isDarkened ? 0.28 : 0.42
      ambientRef.current.intensity += (targetAmp - ambientRef.current.intensity) * k
    }

    if (hemiRef.current) {
      const targetHemi = isDarkened ? 0.45 : 0.65
      hemiRef.current.intensity += (targetHemi - hemiRef.current.intensity) * k
    }
  })

  return (
    <>
      <fog ref={fogRef} attach="fog" args={['#051633', 12, 54]} />
      <ambientLight ref={ambientRef} intensity={0.42} color="#7dd3fc" />
      <hemisphereLight ref={hemiRef} args={['#38bdf8', '#020617', 0.65]} />
    </>
  )
}

/**
 * Switzerland at Night 3D scene supporting both memory exploration
 * and the Grand Cinematic Finale (merging mini hearts -> giant particle heart -> confetti).
 */
export function BlueHeartWorldScene({
  isMobile,
  selectedMemory,
  finalePhase,
  showConfetti,
  mergeProgress,
  transformProgress,
  particleHeartProgress,
  onSelectMemory,
  onZoomComplete,
  onTripleClickSecret,
}: BlueHeartWorldSceneProps) {
  const isDarkened = finalePhase !== 'idle'
  const isFinale = finalePhase === 'finale'

  return (
    <>
      <AtmosphereController isDarkened={isDarkened} />

      <directionalLight position={[8, 14, 10]} intensity={0.9} color="#bae6fd" />
      <directionalLight position={[-10, 8, -8]} intensity={0.48} color="#0284c7" />

      <AuroraBorealis />
      <SwissAlps />
      <StarrySkyParticles
        starCount={isMobile ? 1600 : 2200}
        driftCount={isMobile ? 900 : 1400}
      />
      <AlpineButterflies count={isMobile ? 6 : 8} />
      <CentralOdysseyHeart
        auraCount={isMobile ? 280 : 420}
        finalePhase={finalePhase}
        transformProgress={transformProgress}
        onTripleClickSecret={onTripleClickSecret}
      />
      <OrbitingMiniHearts
        selectedMemoryId={selectedMemory?.id ?? null}
        finalePhase={finalePhase}
        mergeProgress={mergeProgress}
        onSelectMemory={onSelectMemory}
      />
      <OdysseyParticleHeart
        visible={isFinale}
        progress={particleHeartProgress}
        count={isMobile ? 2000 : 2600}
      />
      <OdysseyHeartConfetti
        active={showConfetti && isFinale}
        count={isMobile ? 48 : 75}
      />
      <AlpineLake resolution={isMobile ? 256 : 512} />

      <OdysseyCameraRig
        selectedMemory={selectedMemory}
        finalePhase={finalePhase}
        onZoomComplete={onZoomComplete}
      />
    </>
  )
}
