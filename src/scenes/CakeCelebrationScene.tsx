import { useFrame } from '@react-three/fiber'
import { useRef } from 'react'
import * as THREE from 'three'
import { AlpineButterflies } from './AlpineButterflies'
import { AlpineLake } from './AlpineLake'
import { AuroraBorealis } from './AuroraBorealis'
import { BirthdayCake3D, type CakePhase } from './BirthdayCake3D'
import { StarrySkyParticles } from './StarrySkyParticles'
import { SwissAlps } from './SwissAlps'

interface CakeCelebrationSceneProps {
  phase: CakePhase
  runId: number
  isMobile: boolean
  onCutComplete: () => void
}

function CakeCameraRig({ phase }: { phase: CakePhase }) {
  const lookAtRef = useRef(new THREE.Vector3(0, 1.15, 0))

  useFrame((state, delta) => {
    const cam = state.camera
    const aspect = state.size.width / Math.max(1, state.size.height)
    if (cam instanceof THREE.PerspectiveCamera) {
      const targetFov = aspect < 0.75 ? 64 : aspect < 1.15 ? 54 : 46
      if (cam.fov !== targetFov) {
        cam.fov = targetFov
        cam.updateProjectionMatrix()
      }
    }

    const t = state.clock.elapsedTime
    const isPortrait = aspect < 0.85
    const isCutView = phase === 'ready-to-cut' || phase === 'cut-complete'
    const targetX = isCutView ? (isPortrait ? 0.2 : 0.55) : Math.sin(t * 0.22) * 0.4
    const targetY = isCutView ? (isPortrait ? 3.1 : 2.95) : 2.45 + Math.cos(t * 0.2) * 0.1
    const targetZ = isPortrait ? 9.3 : isCutView ? 6.25 : 6.55

    const k = Math.min(1, delta * 2.8)
    cam.position.x += (targetX - cam.position.x) * k
    cam.position.y += (targetY - cam.position.y) * k
    cam.position.z += (targetZ - cam.position.z) * k

    const lookY = phase === 'cut-complete' ? 1.25 : 1.48
    lookAtRef.current.y += (lookY - lookAtRef.current.y) * k
    cam.lookAt(lookAtRef.current)
  })

  return null
}

/**
 * Switzerland at Night 3D Birthday Cake Celebration Scene.
 */
export function CakeCelebrationScene({
  phase,
  runId,
  isMobile,
  onCutComplete,
}: CakeCelebrationSceneProps) {
  return (
    <>
      <fog attach="fog" args={['#051633', 11, 52]} />

      <ambientLight intensity={0.52} color="#bae6fd" />
      <hemisphereLight args={['#38bdf8', '#020617', 0.72]} />
      <directionalLight position={[6, 12, 8]} intensity={1.15} color="#f0f9ff" />
      <directionalLight position={[-8, 6, 4]} intensity={0.6} color="#38bdf8" />
      <pointLight position={[0, 4.2, 3.2]} intensity={2.4} distance={14} color="#7dd3fc" />

      <AuroraBorealis />
      <SwissAlps />
      <StarrySkyParticles
        starCount={isMobile ? 1400 : 2000}
        driftCount={isMobile ? 750 : 1100}
      />
      <AlpineButterflies count={isMobile ? 4 : 6} />
      <AlpineLake resolution={isMobile ? 256 : 384} />

      <BirthdayCake3D
        phase={phase}
        runId={runId}
        isMobile={isMobile}
        onCutComplete={onCutComplete}
      />

      <CakeCameraRig phase={phase} />
    </>
  )
}
