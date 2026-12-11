import { useFrame } from '@react-three/fiber'
import { useEffect, useMemo, useRef } from 'react'
import * as THREE from 'three'

interface ButterflyConfig {
  center: [number, number, number]
  radiusX: number
  radiusZ: number
  speed: number
  flapSpeed: number
  phase: number
  scale: number
  color: string
}

const BUTTERFLIES: ButterflyConfig[] = [
  { center: [-3.2, 1.4, 2.2], radiusX: 1.4, radiusZ: 1.1, speed: 0.42, flapSpeed: 9.5, phase: 0.3, scale: 0.22, color: '#7dd3fc' },
  { center: [3.6, 1.8, 1.8], radiusX: 1.6, radiusZ: 1.3, speed: 0.36, flapSpeed: 8.8, phase: 1.6, scale: 0.2, color: '#67e8f9' },
  { center: [-5.5, 2.3, -1.5], radiusX: 1.8, radiusZ: 1.4, speed: 0.33, flapSpeed: 9.2, phase: 2.9, scale: 0.24, color: '#93c5fd' },
  { center: [5.4, 2.7, -2.6], radiusX: 1.5, radiusZ: 1.5, speed: 0.38, flapSpeed: 10.1, phase: 4.1, scale: 0.21, color: '#a5f3fc' },
  { center: [-1.8, 3.8, -3.2], radiusX: 1.3, radiusZ: 1.0, speed: 0.44, flapSpeed: 9.0, phase: 5.0, scale: 0.19, color: '#38bdf8' },
  { center: [2.1, 0.85, 4.1], radiusX: 1.2, radiusZ: 0.9, speed: 0.4, flapSpeed: 9.8, phase: 0.9, scale: 0.18, color: '#bae6fd' },
  { center: [-4.4, 1.1, 4.4], radiusX: 1.3, radiusZ: 1.2, speed: 0.35, flapSpeed: 8.5, phase: 3.3, scale: 0.2, color: '#67e8f9' },
  { center: [4.6, 1.2, 3.6], radiusX: 1.4, radiusZ: 1.1, speed: 0.39, flapSpeed: 9.4, phase: 2.2, scale: 0.21, color: '#7dd3fc' },
]

function createWingGeometry(): THREE.ShapeGeometry {
  const shape = new THREE.Shape()
  shape.moveTo(0, 0)
  shape.bezierCurveTo(0.28, 0.52, 0.95, 0.48, 0.85, 0.05)
  shape.bezierCurveTo(0.75, -0.18, 0.42, -0.22, 0.58, -0.45)
  shape.bezierCurveTo(0.32, -0.62, 0.08, -0.35, 0, -0.12)
  return new THREE.ShapeGeometry(shape, 10)
}

interface AlpineButterfliesProps {
  count?: number
}

/**
 * Subtle floating glowing blue butterflies drifting gently across the alpine lake air.
 */
export function AlpineButterflies({ count = 8 }: AlpineButterfliesProps) {
  const groupRefs = useRef<(THREE.Group | null)[]>([])
  const leftWingRefs = useRef<(THREE.Mesh | null)[]>([])
  const rightWingRefs = useRef<(THREE.Mesh | null)[]>([])

  const wingGeometry = useMemo(() => createWingGeometry(), [])
  const activeButterflies = useMemo(
    () => BUTTERFLIES.slice(0, Math.min(count, BUTTERFLIES.length)),
    [count],
  )

  useEffect(() => {
    return () => {
      wingGeometry.dispose()
    }
  }, [wingGeometry])

  useFrame((state) => {
    const t = state.clock.elapsedTime
    for (let i = 0; i < activeButterflies.length; i++) {
      const cfg = activeButterflies[i]
      const group = groupRefs.current[i]
      if (!group) continue

      const angle = t * cfg.speed + cfg.phase
      const x = cfg.center[0] + Math.sin(angle) * cfg.radiusX
      const z = cfg.center[2] + Math.sin(angle * 2) * cfg.radiusZ * 0.5
      const y = cfg.center[1] + Math.sin(t * 1.1 + cfg.phase) * 0.28

      // Face smoothly along tangent direction
      const dx = Math.cos(angle) * cfg.radiusX * cfg.speed
      const dz = Math.cos(angle * 2) * cfg.radiusZ * cfg.speed
      group.position.set(x, y, z)
      group.rotation.y = Math.atan2(dx, dz)

      const flap = Math.sin(t * cfg.flapSpeed + cfg.phase) * 0.72 + 0.15
      const leftWing = leftWingRefs.current[i]
      const rightWing = rightWingRefs.current[i]
      if (leftWing) leftWing.rotation.y = flap
      if (rightWing) rightWing.rotation.y = Math.PI - flap
    }
  })

  return (
    <group>
      {activeButterflies.map((b, i) => (
        <group
          key={i}
          ref={(el) => {
            groupRefs.current[i] = el
          }}
          position={b.center}
          scale={b.scale}
        >
          <mesh
            ref={(el) => {
              leftWingRefs.current[i] = el
            }}
            geometry={wingGeometry}
            rotation={[Math.PI / 2, 0, 0]}
          >
            <meshBasicMaterial
              color={b.color}
              transparent
              opacity={0.78}
              side={THREE.DoubleSide}
              depthWrite={false}
              blending={THREE.AdditiveBlending}
            />
          </mesh>
          <mesh
            ref={(el) => {
              rightWingRefs.current[i] = el
            }}
            geometry={wingGeometry}
            rotation={[Math.PI / 2, Math.PI, 0]}
          >
            <meshBasicMaterial
              color={b.color}
              transparent
              opacity={0.78}
              side={THREE.DoubleSide}
              depthWrite={false}
              blending={THREE.AdditiveBlending}
            />
          </mesh>
        </group>
      ))}
    </group>
  )
}
