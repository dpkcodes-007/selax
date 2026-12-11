import { useFrame } from '@react-three/fiber'
import type { MotionValue } from 'framer-motion'
import { useEffect, useMemo, useRef } from 'react'
import * as THREE from 'three'

const PARTICLE_HEART_VERTEX = /* glsl */ `
  attribute float aPhase;
  attribute float aSize;
  varying vec3 vColor;
  varying float vAlpha;
  uniform float uTime;
  uniform float uProgress;
  uniform float uPixelRatio;

  void main() {
    vColor = color;
    vec3 pos = position;
    pos.x += sin(uTime * 1.15 + aPhase) * 0.04;
    pos.y += cos(uTime * 1.05 + aPhase) * 0.04;
    pos.z += sin(uTime * 0.9 + aPhase) * 0.04;

    vAlpha = (0.65 + 0.35 * sin(uTime * 1.8 + aPhase)) * clamp(uProgress * 1.15, 0.0, 1.0);
    vec4 mvPosition = modelViewMatrix * vec4(pos, 1.0);
    gl_PointSize = aSize * uPixelRatio * (165.0 / max(1.0, -mvPosition.z));
    gl_Position = projectionMatrix * mvPosition;
  }
`

const PARTICLE_HEART_FRAGMENT = /* glsl */ `
  varying vec3 vColor;
  varying float vAlpha;

  void main() {
    float dist = length(gl_PointCoord - vec2(0.5));
    if (dist > 0.5) discard;
    float glow = smoothstep(0.5, 0.04, dist);
    gl_FragColor = vec4(vColor, glow * vAlpha);
  }
`

const HEART_PALETTE = [
  new THREE.Color('#e0f2fe'),
  new THREE.Color('#7dd3fc'),
  new THREE.Color('#38bdf8'),
  new THREE.Color('#22d3ee'),
  new THREE.Color('#60a5fa'),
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

interface OdysseyParticleHeartProps {
  visible: boolean
  progress: MotionValue<number>
  count?: number
}

/**
 * Giant glowing blue particle-based heart revealed during the Grand Finale.
 * Animated via GPU shader uniforms for smooth 60fps mobile & desktop rendering.
 */
export function OdysseyParticleHeart({
  visible,
  progress,
  count = 2600,
}: OdysseyParticleHeartProps) {
  const groupRef = useRef<THREE.Group>(null)
  const materialRef = useRef<THREE.ShaderMaterial>(null)
  const lightRef = useRef<THREE.PointLight>(null)

  const geometry = useMemo(() => {
    const rand = createSeededRandom(202621)
    const positions = new Float32Array(count * 3)
    const colors = new Float32Array(count * 3)
    const phases = new Float32Array(count)
    const sizes = new Float32Array(count)

    const scale = 0.2

    for (let i = 0; i < count; i++) {
      const t = rand() * Math.PI * 2
      const sinT = Math.sin(t)
      const hx = 16 * sinT * sinT * sinT
      const hy =
        13 * Math.cos(t) -
        5 * Math.cos(2 * t) -
        2 * Math.cos(3 * t) -
        Math.cos(4 * t)

      const isOutline = i < count * 0.56
      const r = isOutline
        ? 0.84 + 0.16 * Math.pow(rand(), 0.5)
        : Math.pow(rand(), 0.55) * 0.88

      const thickness = Math.sqrt(Math.max(0.06, 1 - r * r * 0.65))
      const zSpread = (rand() * 2 - 1) * 1.1 * thickness

      const i3 = i * 3
      positions[i3] = hx * scale * r
      positions[i3 + 1] = (hy + 2.2) * scale * r
      positions[i3 + 2] = zSpread

      const c = HEART_PALETTE[Math.floor(rand() * HEART_PALETTE.length)]
      colors[i3] = c.r
      colors[i3 + 1] = c.g
      colors[i3 + 2] = c.b

      phases[i] = rand() * Math.PI * 2
      sizes[i] = 0.7 + rand() * 1.15
    }

    const buffer = new THREE.BufferGeometry()
    buffer.setAttribute('position', new THREE.BufferAttribute(positions, 3))
    buffer.setAttribute('color', new THREE.BufferAttribute(colors, 3))
    buffer.setAttribute('aPhase', new THREE.BufferAttribute(phases, 1))
    buffer.setAttribute('aSize', new THREE.BufferAttribute(sizes, 1))
    return buffer
  }, [count])

  const uniforms = useMemo(
    () => ({
      uTime: { value: 0 },
      uProgress: { value: 0 },
      uPixelRatio: {
        value: typeof window !== 'undefined' ? Math.min(2, window.devicePixelRatio || 1) : 1,
      },
    }),
    [],
  )

  useEffect(() => {
    const mat = materialRef.current
    return () => {
      geometry.dispose()
      mat?.dispose()
    }
  }, [geometry])

  useFrame((state, delta) => {
    if (!visible) return

    const p = progress.get()
    const elapsed = state.clock.elapsedTime
    const breathe = 1 + Math.sin(elapsed * 1.35) * 0.032

    if (groupRef.current) {
      const s = (0.35 + p * 0.7) * breathe
      groupRef.current.scale.setScalar(s)
      groupRef.current.rotation.y += delta * 0.18
      groupRef.current.position.y = 3.2 + Math.sin(elapsed * 0.7) * 0.12
    }

    if (materialRef.current) {
      materialRef.current.uniforms.uTime.value = elapsed
      materialRef.current.uniforms.uProgress.value = p
    }

    if (lightRef.current) {
      lightRef.current.intensity = p * (9.5 + Math.sin(elapsed * 1.35) * 1.2)
    }
  })

  return (
    <group ref={groupRef} position={[0, 3.2, 0]} visible={visible}>
      <points geometry={geometry} frustumCulled={false}>
        <shaderMaterial
          ref={materialRef}
          vertexShader={PARTICLE_HEART_VERTEX}
          fragmentShader={PARTICLE_HEART_FRAGMENT}
          uniforms={uniforms}
          vertexColors
          transparent
          depthWrite={false}
          blending={THREE.AdditiveBlending}
        />
      </points>
      <pointLight
        ref={lightRef}
        color="#38bdf8"
        intensity={0}
        distance={28}
        decay={2}
      />
    </group>
  )
}
