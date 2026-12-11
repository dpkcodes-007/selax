import { useFrame } from '@react-three/fiber'
import { useRef } from 'react'
import * as THREE from 'three'
import { AlpineButterflies } from './AlpineButterflies'
import { AlpineLake } from './AlpineLake'
import { AuroraBorealis } from './AuroraBorealis'
import { BlueBalloonBlast } from './BlueBalloonBlast'
import { ODYSSEY_CAMERA_POSITION, ODYSSEY_CAMERA_TARGET } from './cameraConfig'
import { StarrySkyParticles } from './StarrySkyParticles'
import { SwissAlps } from './SwissAlps'

interface BalloonBlastSceneProps {
  runId: number
  isMobile: boolean
  onBlastStart: () => void
}

function CelebrationCameraSway() {
  const lookVecRef = useRef(new THREE.Vector3(...ODYSSEY_CAMERA_TARGET))

  useFrame((state) => {
    const cam = state.camera
    if (cam instanceof THREE.PerspectiveCamera) {
      const aspect = state.size.width / Math.max(1, state.size.height)
      const targetFov = aspect < 0.75 ? 66 : aspect < 1.15 ? 56 : 50
      if (cam.fov !== targetFov) {
        cam.fov = targetFov
        cam.updateProjectionMatrix()
      }
    }

    const t = state.clock.elapsedTime
    cam.position.set(
      ODYSSEY_CAMERA_POSITION[0] + Math.sin(t * 0.25) * 0.42,
      ODYSSEY_CAMERA_POSITION[1] + Math.cos(t * 0.22) * 0.16,
      ODYSSEY_CAMERA_POSITION[2] + 0.6,
    )
    lookVecRef.current.set(0, 2.2, 0)
    cam.lookAt(lookVecRef.current)
  })

  return null
}

/**
 * Slide 3 Switzerland at Night 3D Celebration Scene:
 * Preserves the Alps, aurora, starry sky, butterflies, and reflective lake
 * while animating the blue balloon blast, confetti, and glowing particles.
 */
export function BalloonBlastScene({
  runId,
  isMobile,
  onBlastStart,
}: BalloonBlastSceneProps) {
  return (
    <>
      <fog attach="fog" args={['#04132e', 12, 56]} />

      <ambientLight intensity={0.48} color="#7dd3fc" />
      <hemisphereLight args={['#38bdf8', '#020617', 0.72]} />
      <directionalLight position={[8, 14, 10]} intensity={1.05} color="#bae6fd" />
      <directionalLight position={[-10, 8, -8]} intensity={0.55} color="#0ea5e9" />

      <AuroraBorealis />
      <SwissAlps />
      <StarrySkyParticles
        starCount={isMobile ? 1500 : 2100}
        driftCount={isMobile ? 800 : 1200}
      />
      <AlpineButterflies count={isMobile ? 4 : 6} />
      <AlpineLake resolution={isMobile ? 256 : 384} />
      <BlueBalloonBlast
        runId={runId}
        isMobile={isMobile}
        onBlastStart={onBlastStart}
      />

      <CelebrationCameraSway />
    </>
  )
}
