import { useFrame } from '@react-three/fiber'
import type { MotionValue } from 'framer-motion'
import { useEffect, useMemo, useRef } from 'react'
import * as THREE from 'three'
import { createHeartShape } from './heartGeometry'

interface HeartConfettiProps {
  visible: boolean
  progress: MotionValue<number>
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

const CONFETTI_COLORS = [
  '#e0f2fe',
  '#7dd3fc',
  '#38bdf8',
  '#22d3ee',
  '#60a5fa',
  '#bae6fd',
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

export function HeartConfetti({
  visible,
  progress,
  count = 90,
}: HeartConfettiProps) {
  const meshRef = useRef<THREE.InstancedMesh>(null)
  const materialRef = useRef<THREE.MeshStandardMaterial>(null)
  const dummyRef = useRef(new THREE.Object3D())

  const geometry = useMemo(() => {
    const shape = createHeartShape()
    const geo = new THREE.ShapeGeometry(shape, 12)
    geo.center()
    return geo
  }, [])

  const { pieces, colors } = useMemo(() => {
    const rand = createSeededRandom(778899)
    const items: ConfettiPiece[] = []
    const itemColors: THREE.Color[] = []

    for (let i = 0; i < count; i++) {
      items.push({
        x: (rand() * 2 - 1) * 11.5,
        y: -0.5 + rand() * 13,
        z: -5 + rand() * 11.5,
        speedY: 0.65 + rand() * 0.75,
        swayAmp: 0.25 + rand() * 0.45,
        swayFreq: 0.8 + rand() * 1.1,
        rotX: rand() * Math.PI * 2,
        rotY: rand() * Math.PI * 2,
        rotZ: rand() * Math.PI * 2,
        rotSpeedX: (rand() * 2 - 1) * 1.1,
        rotSpeedY: (rand() * 2 - 1) * 1.4,
        rotSpeedZ: (rand() * 2 - 1) * 0.9,
        scale: 0.065 + rand() * 0.065,
        phase: rand() * Math.PI * 2,
      })

      itemColors.push(
        new THREE.Color(
          CONFETTI_COLORS[Math.floor(rand() * CONFETTI_COLORS.length)],
        ),
      )
    }

    return { pieces: items, colors: itemColors }
  }, [count])

  const statePiecesRef = useRef<ConfettiPiece[]>([])
  useEffect(() => {
    statePiecesRef.current = pieces.map((item) => ({ ...item }))
  }, [pieces])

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
    if (!visible) return

    const mesh = meshRef.current
    if (!mesh) return

    const p = progress.get()
    const elapsed = state.clock.elapsedTime
    const dummy = dummyRef.current
    const activePieces = statePiecesRef.current

    for (let i = 0; i < activePieces.length; i++) {
      const piece = activePieces[i]
      piece.y -= piece.speedY * delta
      if (piece.y < -0.6) {
        piece.y = 11.5
      }

      piece.rotX += piece.rotSpeedX * delta
      piece.rotY += piece.rotSpeedY * delta
      piece.rotZ += piece.rotSpeedZ * delta

      const swayX = Math.sin(elapsed * piece.swayFreq + piece.phase) * piece.swayAmp
      const swayZ = Math.cos(elapsed * piece.swayFreq * 0.8 + piece.phase) * piece.swayAmp * 0.5

      dummy.position.set(piece.x + swayX, piece.y, piece.z + swayZ)
      dummy.rotation.set(piece.rotX, piece.rotY, piece.rotZ)
      dummy.scale.setScalar(piece.scale * (0.4 + p * 0.6))
      dummy.updateMatrix()

      mesh.setMatrixAt(i, dummy.matrix)
    }

    mesh.instanceMatrix.needsUpdate = true

    if (materialRef.current) {
      materialRef.current.opacity = Math.min(0.9, p * 0.9)
    }
  })

  return (
    <instancedMesh
      ref={meshRef}
      args={[geometry, undefined, count]}
      visible={visible}
      frustumCulled={false}
    >
      <meshStandardMaterial
        ref={materialRef}
        color="#ffffff"
        emissive="#0284c7"
        emissiveIntensity={0.65}
        roughness={0.25}
        metalness={0.45}
        side={THREE.DoubleSide}
        transparent
        opacity={0}
      />
    </instancedMesh>
  )
}
