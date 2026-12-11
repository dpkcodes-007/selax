import { useFrame } from '@react-three/fiber'
import { useEffect, useMemo, useRef } from 'react'
import * as THREE from 'three'
import { createHeartShape } from '../scene/heartGeometry'

interface OdysseyHeartConfettiProps {
  active: boolean
  count?: number
}

interface ConfettiPiece {
  x: number
  y: number
  z: number
  speedY: number
  swayAmp: number
  swayFreq: number
  rotX: number
  rotY: number
  rotZ: number
  rotSpeedX: number
  rotSpeedY: number
  rotSpeedZ: number
  scale: number
  phase: number
}

const BLUE_CONFETTI_SHADES = [
  '#e0f2fe',
  '#bae6fd',
  '#7dd3fc',
  '#38bdf8',
  '#22d3ee',
  '#60a5fa',
  '#2563eb',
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

/**
 * Instanced 3D blue heart-shaped confetti that gently drifts downward
 * after the final birthday message appears.
 */
export function OdysseyHeartConfetti({
  active,
  count = 75,
}: OdysseyHeartConfettiProps) {
  const meshRef = useRef<THREE.InstancedMesh>(null)
  const materialRef = useRef<THREE.MeshStandardMaterial>(null)
  const dummyRef = useRef(new THREE.Object3D())
  const fadeRef = useRef(0)

  const geometry = useMemo(() => {
    const shape = createHeartShape()
    const geo = new THREE.ShapeGeometry(shape, 10)
    geo.center()
    return geo
  }, [])

  const { initialPieces, colors } = useMemo(() => {
    const rand = createSeededRandom(992105)
    const items: ConfettiPiece[] = []
    const itemColors: THREE.Color[] = []

    for (let i = 0; i < count; i++) {
      items.push({
        x: (rand() * 2 - 1) * 11,
        y: 1.0 + rand() * 12.5,
        z: -4.5 + rand() * 11.0,
        speedY: 0.55 + rand() * 0.65,
        swayAmp: 0.22 + rand() * 0.4,
        swayFreq: 0.75 + rand() * 1.0,
        rotX: rand() * Math.PI * 2,
        rotY: rand() * Math.PI * 2,
        rotZ: rand() * Math.PI * 2,
        rotSpeedX: (rand() * 2 - 1) * 1.0,
        rotSpeedY: (rand() * 2 - 1) * 1.3,
        rotSpeedZ: (rand() * 2 - 1) * 0.8,
        scale: 0.055 + rand() * 0.055,
        phase: rand() * Math.PI * 2,
      })

      itemColors.push(
        new THREE.Color(
          BLUE_CONFETTI_SHADES[
            Math.floor(rand() * BLUE_CONFETTI_SHADES.length)
          ],
        ),
      )
    }

    return { initialPieces: items, colors: itemColors }
  }, [count])

  const livePiecesRef = useRef<ConfettiPiece[]>([])
  useEffect(() => {
    livePiecesRef.current = initialPieces.map((item) => ({ ...item }))
  }, [initialPieces])

  useEffect(() => {
    const mesh = meshRef.current
    if (!mesh) return
    for (let i = 0; i < colors.length; i++) {
      mesh.setColorAt(i, colors[i])
    }
    if (mesh.instanceColor) {
      mesh.instanceColor.needsUpdate = true
    }
  }, [colors])

  useEffect(() => {
    return () => {
      geometry.dispose()
    }
  }, [geometry])

  useFrame((state, delta) => {
    const mesh = meshRef.current
    const mat = materialRef.current
    if (!mesh || !mat) return

    const targetFade = active ? 1 : 0
    fadeRef.current += (targetFade - fadeRef.current) * Math.min(1, delta * 2.2)

    if (fadeRef.current < 0.01) {
      mesh.visible = false
      return
    }

    mesh.visible = true
    mat.opacity = fadeRef.current * 0.88

    const dt = Math.min(0.05, delta)
    const elapsed = state.clock.elapsedTime
    const dummy = dummyRef.current
    const pieces = livePiecesRef.current

    for (let i = 0; i < pieces.length; i++) {
      const p = pieces[i]
      p.y -= p.speedY * dt
      if (p.y < -0.5) {
        p.y = 11.8
      }

      p.rotX += p.rotSpeedX * dt
      p.rotY += p.rotSpeedY * dt
      p.rotZ += p.rotSpeedZ * dt

      const swayX = Math.sin(elapsed * p.swayFreq + p.phase) * p.swayAmp
      const swayZ =
        Math.cos(elapsed * p.swayFreq * 0.8 + p.phase) * p.swayAmp * 0.45

      dummy.position.set(p.x + swayX, p.y, p.z + swayZ)
      dummy.rotation.set(p.rotX, p.rotY, p.rotZ)
      dummy.scale.setScalar(p.scale * (0.4 + fadeRef.current * 0.6))
      dummy.updateMatrix()

      mesh.setMatrixAt(i, dummy.matrix)
    }

    mesh.instanceMatrix.needsUpdate = true
  })

  return (
    <instancedMesh
      ref={meshRef}
      args={[geometry, undefined, count]}
      visible={false}
      frustumCulled={false}
    >
      <meshStandardMaterial
        ref={materialRef}
        color="#ffffff"
        emissive="#0284c7"
        emissiveIntensity={0.62}
        roughness={0.26}
        metalness={0.45}
        side={THREE.DoubleSide}
        transparent
        opacity={0}
      />
    </instancedMesh>
  )
}
