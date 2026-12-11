import { MeshReflectorMaterial } from '@react-three/drei'
import { useFrame } from '@react-three/fiber'
import { useEffect, useMemo, useRef, type ComponentRef } from 'react'
import * as THREE from 'three'

function createAlpineWaveTextures(): {
  normalMap: THREE.DataTexture
  distortionMap: THREE.DataTexture
} {
  const size = 256
  const normalData = new Uint8Array(size * size * 4)
  const distortionData = new Uint8Array(size * size * 4)
  const twoPi = Math.PI * 2

  for (let y = 0; y < size; y++) {
    for (let x = 0; x < size; x++) {
      const u = x / size
      const v = y / size

      const dx =
        Math.cos(u * twoPi * 3 + v * twoPi * 2) * 0.42 +
        Math.cos(u * twoPi * 5 - v * twoPi * 4) * 0.24 +
        Math.sin(u * twoPi * 7 + v * twoPi * 6) * 0.1

      const dy =
        Math.sin(v * twoPi * 3 - u * twoPi * 2) * 0.42 +
        Math.cos(v * twoPi * 5 + u * twoPi * 3) * 0.24 +
        Math.sin(v * twoPi * 8 - u * twoPi * 5) * 0.1

      const nx = -dx * 0.3
      const ny = -dy * 0.3
      const nz = 1.0
      const len = Math.hypot(nx, ny, nz)

      const idx = (y * size + x) * 4
      normalData[idx] = Math.round(((nx / len) * 0.5 + 0.5) * 255)
      normalData[idx + 1] = Math.round(((ny / len) * 0.5 + 0.5) * 255)
      normalData[idx + 2] = Math.round(((nz / len) * 0.5 + 0.5) * 255)
      normalData[idx + 3] = 255

      const h = Math.max(0, Math.min(255, Math.round((0.5 + (dx + dy) * 0.22) * 255)))
      distortionData[idx] = h
      distortionData[idx + 1] = h
      distortionData[idx + 2] = h
      distortionData[idx + 3] = 255
    }
  }

  const normalMap = new THREE.DataTexture(normalData, size, size, THREE.RGBAFormat)
  normalMap.wrapS = THREE.RepeatWrapping
  normalMap.wrapT = THREE.RepeatWrapping
  normalMap.repeat.set(9, 9)
  normalMap.needsUpdate = true

  const distortionMap = new THREE.DataTexture(distortionData, size, size, THREE.RGBAFormat)
  distortionMap.wrapS = THREE.RepeatWrapping
  distortionMap.wrapT = THREE.RepeatWrapping
  distortionMap.repeat.set(7, 7)
  distortionMap.needsUpdate = true

  return { normalMap, distortionMap }
}

interface AlpineLakeProps {
  resolution?: number
}

/**
 * Peaceful reflective Swiss alpine lake reflecting the mountains, aurora,
 * glowing hearts, and drifting blue particles.
 */
export function AlpineLake({ resolution = 512 }: AlpineLakeProps) {
  const materialRef = useRef<ComponentRef<typeof MeshReflectorMaterial>>(null)

  const { normalMap, distortionMap } = useMemo(
    () => createAlpineWaveTextures(),
    [],
  )

  useEffect(() => {
    return () => {
      normalMap.dispose()
      distortionMap.dispose()
    }
  }, [normalMap, distortionMap])

  useFrame((_, delta) => {
    const mat = materialRef.current
    if (!mat) return

    if (mat.normalMap) {
      mat.normalMap.offset.x = (mat.normalMap.offset.x + delta * 0.014) % 1
      mat.normalMap.offset.y = (mat.normalMap.offset.y + delta * 0.01) % 1
    }
    if (mat.distortionMap) {
      mat.distortionMap.offset.x = (mat.distortionMap.offset.x - delta * 0.01) % 1
      mat.distortionMap.offset.y = (mat.distortionMap.offset.y + delta * 0.013) % 1
    }
  })

  return (
    <mesh rotation={[-Math.PI / 2, 0, 0]} position={[0, -0.35, 0]}>
      <circleGeometry args={[52, 64]} />
      <MeshReflectorMaterial
        ref={materialRef}
        blur={[280, 80]}
        resolution={resolution}
        mixBlur={0.85}
        mixStrength={28}
        roughness={0.3}
        depthScale={1.05}
        minDepthThreshold={0.4}
        maxDepthThreshold={1.4}
        color="#061c3d"
        metalness={0.62}
        mirror={0.68}
        normalMap={normalMap}
        normalScale={new THREE.Vector2(0.24, 0.24)}
        distortionMap={distortionMap}
        distortion={0.18}
      />
    </mesh>
  )
}
