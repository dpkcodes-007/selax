import { useFrame } from '@react-three/fiber'
import { useEffect, useMemo, useRef } from 'react'
import * as THREE from 'three'

const AURORA_VERTEX_SHADER = /* glsl */ `
  varying vec2 vUv;
  uniform float uTime;
  uniform float uSpeed;

  void main() {
    vUv = uv;
    vec3 pos = position;
    float wave = sin(uv.x * 6.2831 + uTime * uSpeed) * 1.4
               + cos(uv.x * 12.566 - uTime * uSpeed * 0.7) * 0.65;
    pos.z += wave;
    pos.y += sin(uv.x * 4.5 + uTime * uSpeed * 0.6) * 0.55;
    gl_Position = projectionMatrix * modelViewMatrix * vec4(pos, 1.0);
  }
`

const AURORA_FRAGMENT_SHADER = /* glsl */ `
  varying vec2 vUv;
  uniform float uTime;
  uniform float uSpeed;
  uniform float uSeed;
  uniform vec3 uColorLow;
  uniform vec3 uColorHigh;

  float hash(vec2 p) {
    return fract(sin(dot(p, vec2(127.1, 311.7))) * 43758.5453123);
  }

  float noise(vec2 p) {
    vec2 i = floor(p);
    vec2 f = fract(p);
    f = f * f * (3.0 - 2.0 * f);
    float a = hash(i);
    float b = hash(i + vec2(1.0, 0.0));
    float c = hash(i + vec2(0.0, 1.0));
    float d = hash(i + vec2(1.0, 1.0));
    return mix(mix(a, b, f.x), mix(c, d, f.x), f.y);
  }

  void main() {
    float flow = noise(vec2(vUv.x * 5.0 + uTime * uSpeed * 0.35 + uSeed, vUv.y * 1.5 - uTime * 0.08));
    float curtain = noise(vec2(vUv.x * 14.0 - uTime * uSpeed * 0.5 + uSeed, vUv.y * 0.6));
    float ribbons = smoothstep(0.28, 0.88, flow * 0.65 + curtain * 0.55);

    // Fade smoothly along top, bottom, and lateral edges
    float vertMask = smoothstep(0.0, 0.25, vUv.y) * smoothstep(1.0, 0.32, vUv.y);
    float horizMask = smoothstep(0.0, 0.16, vUv.x) * smoothstep(1.0, 0.84, vUv.x);
    float alpha = ribbons * vertMask * horizMask * 0.58;

    vec3 color = mix(uColorLow, uColorHigh, smoothstep(0.15, 0.85, vUv.y));
    gl_FragColor = vec4(color, alpha);
  }
`

interface AuroraRibbonProps {
  position: [number, number, number]
  rotation: [number, number, number]
  width: number
  height: number
  speed: number
  seed: number
  colorLow: string
  colorHigh: string
}

function AuroraRibbon({
  position,
  rotation,
  width,
  height,
  speed,
  seed,
  colorLow,
  colorHigh,
}: AuroraRibbonProps) {
  const materialRef = useRef<THREE.ShaderMaterial>(null)

  const uniforms = useMemo(
    () => ({
      uTime: { value: 0 },
      uSpeed: { value: speed },
      uSeed: { value: seed },
      uColorLow: { value: new THREE.Color(colorLow) },
      uColorHigh: { value: new THREE.Color(colorHigh) },
    }),
    [speed, seed, colorLow, colorHigh],
  )

  useEffect(() => {
    const mat = materialRef.current
    return () => {
      mat?.dispose()
    }
  }, [])

  useFrame((state) => {
    if (materialRef.current) {
      materialRef.current.uniforms.uTime.value = state.clock.elapsedTime
    }
  })

  return (
    <mesh position={position} rotation={rotation}>
      <planeGeometry args={[width, height, 64, 16]} />
      <shaderMaterial
        ref={materialRef}
        vertexShader={AURORA_VERTEX_SHADER}
        fragmentShader={AURORA_FRAGMENT_SHADER}
        uniforms={uniforms}
        transparent
        depthWrite={false}
        side={THREE.DoubleSide}
        blending={THREE.AdditiveBlending}
      />
    </mesh>
  )
}

/**
 * Moving blue Northern Lights (Aurora Borealis) rippling across the alpine night sky.
 */
export function AuroraBorealis() {
  return (
    <group>
      <AuroraRibbon
        position={[-2, 13.5, -26]}
        rotation={[0.2, 0.12, -0.06]}
        width={48}
        height={11}
        speed={0.22}
        seed={1.7}
        colorLow="#0284c7"
        colorHigh="#67e8f9"
      />
      <AuroraRibbon
        position={[4, 15.2, -31]}
        rotation={[0.22, -0.14, 0.05]}
        width={54}
        height={12}
        speed={0.17}
        seed={5.3}
        colorLow="#2563eb"
        colorHigh="#38bdf8"
      />
    </group>
  )
}
