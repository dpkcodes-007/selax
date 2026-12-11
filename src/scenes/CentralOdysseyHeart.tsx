import { useFrame, type ThreeEvent } from '@react-three/fiber'
import type { MotionValue } from 'framer-motion'
import { useEffect, useMemo, useRef } from 'react'
import * as THREE from 'three'
import { createHeartGeometry } from '../scene/heartGeometry'
import type { OdysseyFinalePhase } from './odysseyFinaleTypes'

const AURA_VERTEX_SHADER = /* glsl */ `
  attribute float aAngle;
  attribute float aRadius;
  attribute float aSpeed;
  attribute float aHeight;
  attribute float aSize;
  varying vec3 vColor;
  varying float vAlpha;
  uniform float uTime;
  uniform float uPixelRatio;
  uniform float uBoost;

  void main() {
    vColor = color;
    float angle = aAngle + uTime * aSpeed * (1.0 + uBoost * 1.4);
    float radius = aRadius * (1.0 + uBoost * 0.48);
    float bob = sin(uTime * 1.3 + aAngle * 2.0) * 0.22;
    vec3 pos = vec3(
      cos(angle) * radius,
      aHeight + bob,
      sin(angle) * radius
    );

    vAlpha = (0.45 + 0.55 * sin(uTime * 1.8 + aAngle * 3.0)) * (1.0 + uBoost * 0.35);
    vec4 mvPosition = modelViewMatrix * vec4(pos, 1.0);
    gl_PointSize = aSize * (1.0 + uBoost * 0.35) * uPixelRatio * (140.0 / max(1.0, -mvPosition.z));
    gl_Position = projectionMatrix * mvPosition;
  }
`

const AURA_FRAGMENT_SHADER = /* glsl */ `
  varying vec3 vColor;
  varying float vAlpha;

  void main() {
    float dist = length(gl_PointCoord - vec2(0.5));
    if (dist > 0.5) discard;
    float glow = smoothstep(0.5, 0.05, dist);
    gl_FragColor = vec4(vColor, glow * vAlpha * 0.85);
  }
`

function createSeededRandom(seed: number) {
  let s = seed >>> 0
  return () => {
    s = (s + 0x6d2b79f5) | 0
    let t = Math.imul(s ^ (s >>> 15), 1 | s)
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296
  }
}

const AURA_COLORS = [
  new THREE.Color('#e0f2fe'),
  new THREE.Color('#7dd3fc'),
  new THREE.Color('#38bdf8'),
  new THREE.Color('#22d3ee'),
]

const TRIPLE_CLICK_WINDOW_MS = 650

interface CentralOdysseyHeartProps {
  auraCount?: number
  finalePhase: OdysseyFinalePhase
  transformProgress: MotionValue<number>
  onTripleClickSecret: () => void
}

/**
 * Large semi-transparent glowing blue heart at the center of the Swiss night scene.
 * Supports subtle triple-click Easter egg detection in idle mode (no hints shown),
 * and grows/brightens/dissolves into the giant particle heart during the finale.
 */
export function CentralOdysseyHeart({
  auraCount = 420,
  finalePhase,
  transformProgress,
  onTripleClickSecret,
}: CentralOdysseyHeartProps) {
  const heartGroupRef = useRef<THREE.Group>(null)
  const materialRef = useRef<THREE.MeshPhysicalMaterial>(null)
  const lightRef = useRef<THREE.PointLight>(null)
  const auraMaterialRef = useRef<THREE.ShaderMaterial>(null)

  const tapBoostRef = useRef(0)
  const clickCountRef = useRef(0)
  const clickTimerRef = useRef<number | null>(null)

  const heartGeometry = useMemo(
    () =>
      createHeartGeometry({
        depth: 0.44,
        bevelSize: 0.16,
        bevelThickness: 0.16,
        bevelSegments: 10,
        curveSegments: 36,
      }),
    [],
  )

  const auraGeometry = useMemo(() => {
    const rand = createSeededRandom(445566)
    const positions = new Float32Array(auraCount * 3)
    const colors = new Float32Array(auraCount * 3)
    const angles = new Float32Array(auraCount)
    const radii = new Float32Array(auraCount)
    const speeds = new Float32Array(auraCount)
    const heights = new Float32Array(auraCount)
    const sizes = new Float32Array(auraCount)

    for (let i = 0; i < auraCount; i++) {
      const i3 = i * 3
      angles[i] = rand() * Math.PI * 2
      radii[i] = 1.65 + rand() * 1.75
      speeds[i] = (0.18 + rand() * 0.28) * (rand() > 0.2 ? 1 : -1)
      heights[i] = (rand() * 2 - 1) * 1.45
      sizes[i] = 0.65 + rand() * 1.2

      positions[i3] = Math.cos(angles[i]) * radii[i]
      positions[i3 + 1] = heights[i]
      positions[i3 + 2] = Math.sin(angles[i]) * radii[i]

      const c = AURA_COLORS[Math.floor(rand() * AURA_COLORS.length)]
      colors[i3] = c.r
      colors[i3 + 1] = c.g
      colors[i3 + 2] = c.b
    }

    const buffer = new THREE.BufferGeometry()
    buffer.setAttribute('position', new THREE.BufferAttribute(positions, 3))
    buffer.setAttribute('color', new THREE.BufferAttribute(colors, 3))
    buffer.setAttribute('aAngle', new THREE.BufferAttribute(angles, 1))
    buffer.setAttribute('aRadius', new THREE.BufferAttribute(radii, 1))
    buffer.setAttribute('aSpeed', new THREE.BufferAttribute(speeds, 1))
    buffer.setAttribute('aHeight', new THREE.BufferAttribute(heights, 1))
    buffer.setAttribute('aSize', new THREE.BufferAttribute(sizes, 1))
    return buffer
  }, [auraCount])

  const auraUniforms = useMemo(
    () => ({
      uTime: { value: 0 },
      uPixelRatio: {
        value: typeof window !== 'undefined' ? Math.min(2, window.devicePixelRatio || 1) : 1,
      },
      uBoost: { value: 0 },
    }),
    [],
  )

  useEffect(() => {
    const auraMat = auraMaterialRef.current
    return () => {
      if (clickTimerRef.current !== null) {
        window.clearTimeout(clickTimerRef.current)
      }
      heartGeometry.dispose()
      auraGeometry.dispose()
      auraMat?.dispose()
    }
  }, [auraGeometry, heartGeometry])

  const handleHeartClick = (e: ThreeEvent<MouseEvent>) => {
    if (finalePhase !== 'idle') return
    e.stopPropagation()

    tapBoostRef.current = 1
    clickCountRef.current += 1

    if (clickTimerRef.current !== null) {
      window.clearTimeout(clickTimerRef.current)
      clickTimerRef.current = null
    }

    if (clickCountRef.current >= 3) {
      clickCountRef.current = 0
      onTripleClickSecret()
      return
    }

    clickTimerRef.current = window.setTimeout(() => {
      clickCountRef.current = 0
      clickTimerRef.current = null
    }, TRIPLE_CLICK_WINDOW_MS)
  }

  useFrame((state, delta) => {
    const t = state.clock.elapsedTime
    const tx = finalePhase === 'idle' ? 0 : transformProgress.get()

    if (tapBoostRef.current > 0) {
      tapBoostRef.current = Math.max(0, tapBoostRef.current - delta * 3.2)
    }

    const pulseAmp = finalePhase === 'transforming' ? 0.045 + tx * 0.075 : 0.045
    const pulseSpeed = finalePhase === 'merging' ? 2.4 : finalePhase === 'transforming' ? 2.8 : 1.35
    const pulse =
      1 +
      Math.sin(t * pulseSpeed) * pulseAmp +
      Math.sin(t * pulseSpeed * 2) * 0.015

    if (heartGroupRef.current) {
      const spin = finalePhase === 'transforming' ? 0.26 + tx * 0.75 : 0.26
      heartGroupRef.current.rotation.y += delta * spin
      heartGroupRef.current.position.y = Math.sin(t * 0.72) * 0.18 * (1 - tx)
      const expandedScale = 1.58 + tx * 1.35 + tapBoostRef.current * 0.1
      heartGroupRef.current.scale.setScalar(expandedScale * pulse)
    }

    if (materialRef.current) {
      const mergeGlow = finalePhase === 'merging' ? 0.5 : 0
      materialRef.current.emissiveIntensity =
        0.52 + mergeGlow + tx * 3.1 + tapBoostRef.current * 0.55

      if (finalePhase === 'transforming') {
        const fade = tx > 0.65 ? Math.max(0, 1 - (tx - 0.65) / 0.35) : 1
        materialRef.current.opacity = Math.min(0.95, 0.74 + tx * 0.2) * fade
      } else {
        materialRef.current.opacity = 0.74
      }
    }

    if (lightRef.current) {
      const fadeLight =
        finalePhase === 'transforming' && tx > 0.72
          ? Math.max(0, 1 - (tx - 0.72) / 0.28)
          : 1
      lightRef.current.intensity =
        (4.6 + Math.sin(t * 1.35) * 0.75 + tx * 14 + tapBoostRef.current * 1.8) *
        fadeLight
    }

    if (auraMaterialRef.current) {
      auraMaterialRef.current.uniforms.uTime.value = t
      auraMaterialRef.current.uniforms.uBoost.value =
        finalePhase === 'idle' ? 0 : Math.min(1, tx + (finalePhase === 'merging' ? 0.25 : 0))
    }
  })

  return (
    <group position={[0, 2.5, 0]} visible={finalePhase !== 'finale'}>
      <group ref={heartGroupRef} scale={1.58}>
        <mesh geometry={heartGeometry} onClick={handleHeartClick}>
          <meshPhysicalMaterial
            ref={materialRef}
            color="#38bdf8"
            emissive="#0284c7"
            emissiveIntensity={0.52}
            transparent
            opacity={0.74}
            roughness={0.12}
            metalness={0.08}
            clearcoat={1}
            clearcoatRoughness={0.08}
            ior={1.45}
            reflectivity={0.92}
          />
        </mesh>
        <pointLight
          ref={lightRef}
          color="#38bdf8"
          intensity={4.6}
          distance={20}
          decay={2}
        />
      </group>

      {/* Orbiting glowing blue particle aura surrounding the central heart */}
      <points geometry={auraGeometry} frustumCulled={false}>
        <shaderMaterial
          ref={auraMaterialRef}
          vertexShader={AURA_VERTEX_SHADER}
          fragmentShader={AURA_FRAGMENT_SHADER}
          uniforms={auraUniforms}
          vertexColors
          transparent
          depthWrite={false}
          blending={THREE.AdditiveBlending}
        />
      </points>
    </group>
  )
}
