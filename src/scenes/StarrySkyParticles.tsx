import { useFrame } from '@react-three/fiber'
import { useEffect, useMemo, useRef } from 'react'
import * as THREE from 'three'

const STAR_VERTEX_SHADER = /* glsl */ `
  attribute float aScale;
  attribute float aPhase;
  attribute float aDrift;
  varying vec3 vColor;
  varying float vTwinkle;
  uniform float uTime;
  uniform float uPixelRatio;

  void main() {
    vColor = color;
    vec3 pos = position;

    // Gentle upward & lateral drift with seamless vertical wrap for lower particles
    if (aDrift > 0.0) {
      pos.y = mod(pos.y + uTime * aDrift, 20.0) - 0.2;
      pos.x += sin(uTime * 0.35 + aPhase) * 0.28;
      pos.z += cos(uTime * 0.3 + aPhase) * 0.22;
    }

    vTwinkle = 0.55 + 0.45 * sin(uTime * 1.4 + aPhase);

    vec4 mvPosition = modelViewMatrix * vec4(pos, 1.0);
    gl_PointSize = aScale * uPixelRatio * (180.0 / max(1.0, -mvPosition.z));
    gl_Position = projectionMatrix * mvPosition;
  }
`

const STAR_FRAGMENT_SHADER = /* glsl */ `
  varying vec3 vColor;
  varying float vTwinkle;

  void main() {
    float dist = length(gl_PointCoord - vec2(0.5));
    if (dist > 0.5) discard;
    float glow = smoothstep(0.5, 0.04, dist);
    gl_FragColor = vec4(vColor, glow * vTwinkle);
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

const PALETTE = [
  new THREE.Color('#e0f2fe'),
  new THREE.Color('#bae6fd'),
  new THREE.Color('#7dd3fc'),
  new THREE.Color('#38bdf8'),
  new THREE.Color('#22d3ee'),
  new THREE.Color('#93c5fd'),
]

interface StarrySkyParticlesProps {
  starCount?: number
  driftCount?: number
}

/**
 * GPU-animated deep blue starry sky and thousands of drifting glowing blue particles.
 */
export function StarrySkyParticles({
  starCount = 2200,
  driftCount = 1400,
}: StarrySkyParticlesProps) {
  const materialRef = useRef<THREE.ShaderMaterial>(null)
  const totalCount = starCount + driftCount

  const geometry = useMemo(() => {
    const rand = createSeededRandom(12120521)
    const positions = new Float32Array(totalCount * 3)
    const colors = new Float32Array(totalCount * 3)
    const scales = new Float32Array(totalCount)
    const phases = new Float32Array(totalCount)
    const drifts = new Float32Array(totalCount)

    // Upper sky star dome
    for (let i = 0; i < starCount; i++) {
      const radius = 34 + rand() * 22
      const theta = rand() * Math.PI * 2
      const phi = rand() * Math.PI * 0.46
      const i3 = i * 3

      positions[i3] = Math.cos(theta) * Math.cos(phi) * radius
      positions[i3 + 1] = Math.sin(phi) * radius + 1.5
      positions[i3 + 2] = Math.sin(theta) * Math.cos(phi) * radius

      const c = PALETTE[Math.floor(rand() * 3)]
      colors[i3] = c.r
      colors[i3 + 1] = c.g
      colors[i3 + 2] = c.b

      scales[i] = 0.65 + rand() * 1.15
      phases[i] = rand() * Math.PI * 2
      drifts[i] = 0
    }

    // Midground drifting glowing blue particles over the alpine lake
    for (let j = 0; j < driftCount; j++) {
      const idx = starCount + j
      const i3 = idx * 3
      const radius = 1.6 + rand() * 22
      const theta = rand() * Math.PI * 2

      positions[i3] = Math.cos(theta) * radius
      positions[i3 + 1] = rand() * 19.5
      positions[i3 + 2] = Math.sin(theta) * radius

      const c = PALETTE[2 + Math.floor(rand() * (PALETTE.length - 2))]
      colors[i3] = c.r
      colors[i3 + 1] = c.g
      colors[i3 + 2] = c.b

      scales[idx] = 0.55 + rand() * 1.25
      phases[idx] = rand() * Math.PI * 2
      drifts[idx] = 0.1 + rand() * 0.22
    }

    const buffer = new THREE.BufferGeometry()
    buffer.setAttribute('position', new THREE.BufferAttribute(positions, 3))
    buffer.setAttribute('color', new THREE.BufferAttribute(colors, 3))
    buffer.setAttribute('aScale', new THREE.BufferAttribute(scales, 1))
    buffer.setAttribute('aPhase', new THREE.BufferAttribute(phases, 1))
    buffer.setAttribute('aDrift', new THREE.BufferAttribute(drifts, 1))
    return buffer
  }, [driftCount, starCount, totalCount])

  const uniforms = useMemo(
    () => ({
      uTime: { value: 0 },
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

  useFrame((state) => {
    if (materialRef.current) {
      materialRef.current.uniforms.uTime.value = state.clock.elapsedTime
    }
  })

  return (
    <points geometry={geometry} frustumCulled={false}>
      <shaderMaterial
        ref={materialRef}
        vertexShader={STAR_VERTEX_SHADER}
        fragmentShader={STAR_FRAGMENT_SHADER}
        uniforms={uniforms}
        vertexColors
        transparent
        depthWrite={false}
        blending={THREE.AdditiveBlending}
      />
    </points>
  )
}
