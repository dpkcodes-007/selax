import { useFrame } from '@react-three/fiber'
import { useEffect, useMemo, useRef } from 'react'
import * as THREE from 'three'

const BALLOON_SHADES = [
  { name: 'baby', color: '#bde0fe', metalness: 0.15, roughness: 0.25 },
  { name: 'sky', color: '#7dd3fc', metalness: 0.2, roughness: 0.22 },
  { name: 'powder', color: '#b0e0e6', metalness: 0.12, roughness: 0.28 },
  { name: 'royal', color: '#2563eb', metalness: 0.25, roughness: 0.2 },
  { name: 'sapphire', color: '#0f52ba', metalness: 0.3, roughness: 0.18 },
  { name: 'navy', color: '#0a2463', metalness: 0.28, roughness: 0.22 },
  { name: 'metallic', color: '#38bdf8', metalness: 0.85, roughness: 0.16 },
  { name: 'icy', color: '#e0f2fe', metalness: 0.22, roughness: 0.18 },
] as const

const CONFETTI_PALETTE = [
  '#bde0fe',
  '#7dd3fc',
  '#38bdf8',
  '#2563eb',
  '#e0f2fe',
  '#67e8f9',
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
 * Generates a realistic teardrop balloon geometry via LatheGeometry.
 */
function createBalloonGeometry(): THREE.LatheGeometry {
  const points: THREE.Vector2[] = [
    new THREE.Vector2(0.0, -0.78),
    new THREE.Vector2(0.06, -0.75),
    new THREE.Vector2(0.03, -0.68),
    new THREE.Vector2(0.14, -0.52),
    new THREE.Vector2(0.32, -0.25),
    new THREE.Vector2(0.46, 0.08),
    new THREE.Vector2(0.49, 0.34),
    new THREE.Vector2(0.41, 0.56),
    new THREE.Vector2(0.24, 0.72),
    new THREE.Vector2(0.0, 0.78),
  ]
  const geo = new THREE.LatheGeometry(points, 22)
  geo.computeVertexNormals()
  return geo
}

function createBurstGlowTexture(): THREE.CanvasTexture {
  const size = 48
  const canvas = document.createElement('canvas')
  canvas.width = size
  canvas.height = size
  const ctx = canvas.getContext('2d')
  if (ctx) {
    const c = size / 2
    const grad = ctx.createRadialGradient(c, c, 0, c, c, c)
    grad.addColorStop(0, 'rgba(255, 255, 255, 1)')
    grad.addColorStop(0.3, 'rgba(125, 211, 252, 0.85)')
    grad.addColorStop(1, 'rgba(56, 189, 248, 0)')
    ctx.fillStyle = grad
    ctx.fillRect(0, 0, size, size)
  }
  const tex = new THREE.CanvasTexture(canvas)
  tex.needsUpdate = true
  return tex
}

interface BalloonSpec {
  startPos: THREE.Vector3
  gatherPos: THREE.Vector3
  scatterVel: THREE.Vector3
  floatDrift: THREE.Vector3
  isKeeper: boolean
  scale: number
  shadeIndex: number
  phase: number
  spinSpeed: number
}

interface ConfettiSpec {
  vel: THREE.Vector3
  rot: THREE.Euler
  rotVel: THREE.Vector3
  scale: number
  swayPhase: number
}

const GATHER_START_SEC = 0.6
const BLAST_TIME_SEC = 2.05
const CLUSTER_CENTER = new THREE.Vector3(0, 2.3, 0)

interface BlueBalloonBlastProps {
  runId: number
  isMobile: boolean
  onBlastStart: () => void
}

/**
 * 3D Blue Balloon Blast sequence:
 * 1. Balloons in 8 shades of blue gather smoothly toward center.
 * 2. Radiant burst occurs at BLAST_TIME_SEC.
 * 3. Balloons scatter outward while buoyant keepers float across the sky,
 *    accompanied by 3D blue confetti and glowing burst particles.
 */
export function BlueBalloonBlast({
  runId,
  isMobile,
  onBlastStart,
}: BlueBalloonBlastProps) {
  const balloonCount = isMobile ? 30 : 44
  const confettiCount = isMobile ? 75 : 120
  const burstParticleCount = isMobile ? 160 : 250

  const balloonGroupRefs = useRef<(THREE.Group | null)[]>([])
  const confettiMeshRef = useRef<THREE.InstancedMesh>(null)
  const confettiMatRef = useRef<THREE.MeshStandardMaterial>(null)
  const burstPointsRef = useRef<THREE.Points>(null)
  const burstMatRef = useRef<THREE.PointsMaterial>(null)
  const flashLightRef = useRef<THREE.PointLight>(null)

  const elapsedRef = useRef(0)
  const blastTriggeredRef = useRef(false)
  const dummyRef = useRef(new THREE.Object3D())
  const tempPosRef = useRef(new THREE.Vector3())

  const onBlastStartRef = useRef(onBlastStart)
  useEffect(() => {
    onBlastStartRef.current = onBlastStart
  }, [onBlastStart])

  const balloonGeometry = useMemo(() => createBalloonGeometry(), [])
  const stringGeometry = useMemo(
    () => new THREE.CylinderGeometry(0.008, 0.008, 0.72, 6),
    [],
  )
  const confettiGeometry = useMemo(() => new THREE.PlaneGeometry(0.14, 0.08), [])
  const burstTexture = useMemo(() => createBurstGlowTexture(), [])

  const shadeMaterials = useMemo(
    () =>
      BALLOON_SHADES.map(
        (shade) =>
          new THREE.MeshStandardMaterial({
            color: shade.color,
            metalness: shade.metalness,
            roughness: shade.roughness,
            emissive: shade.color,
            emissiveIntensity: 0.12,
          }),
      ),
    [],
  )

  const stringMaterial = useMemo(
    () =>
      new THREE.MeshBasicMaterial({
        color: '#bae6fd',
        transparent: true,
        opacity: 0.45,
      }),
    [],
  )

  // Generate deterministic balloon, confetti, and burst-particle kinematics per runId
  const { balloons, confettiItems, confettiColors, burstGeometry, burstVelocities } =
    useMemo(() => {
      const rand = createSeededRandom(5500 + runId * 131)

      const bList: BalloonSpec[] = []
      for (let i = 0; i < balloonCount; i++) {
        const theta = rand() * Math.PI * 2
        const startDist = 7.5 + rand() * 5.5
        const startPos = new THREE.Vector3(
          Math.cos(theta) * startDist,
          0.3 + rand() * 4.6,
          Math.sin(theta) * startDist * 0.65 - 1.2,
        )

        const gTheta = rand() * Math.PI * 2
        const gPhi = (rand() - 0.5) * Math.PI * 0.6
        const gRadius = 0.65 + rand() * 1.45
        const gatherPos = new THREE.Vector3(
          CLUSTER_CENTER.x + Math.cos(gTheta) * Math.cos(gPhi) * gRadius,
          CLUSTER_CENTER.y + Math.sin(gPhi) * gRadius * 0.9,
          CLUSTER_CENTER.z + Math.sin(gTheta) * Math.cos(gPhi) * gRadius,
        )

        const outDir = gatherPos
          .clone()
          .sub(CLUSTER_CENTER)
          .normalize()
        if (outDir.lengthSq() < 0.01) {
          outDir.set(Math.cos(theta), 0.4, Math.sin(theta)).normalize()
        }
        // Bias scatter slightly upward and wide so balloons fill the frame cinematically
        outDir.y += 0.32 + rand() * 0.45
        outDir.normalize()

        const isKeeper = i % 3 === 0
        const scatterSpeed = isKeeper ? 4.2 + rand() * 2.2 : 6.8 + rand() * 4.8

        bList.push({
          startPos,
          gatherPos,
          scatterVel: outDir.multiplyScalar(scatterSpeed),
          floatDrift: new THREE.Vector3(
            (rand() - 0.5) * 0.45,
            0.38 + rand() * 0.35,
            (rand() - 0.5) * 0.25,
          ),
          isKeeper,
          scale: 0.34 + rand() * 0.34,
          shadeIndex: i % BALLOON_SHADES.length,
          phase: rand() * Math.PI * 2,
          spinSpeed: (rand() - 0.5) * 1.1,
        })
      }

      const cList: ConfettiSpec[] = []
      const cColors: THREE.Color[] = []
      for (let i = 0; i < confettiCount; i++) {
        const theta = rand() * Math.PI * 2
        const up = 0.1 + rand() * 0.95
        const radial = 0.4 + rand() * 1.0
        const speed = 3.8 + rand() * 6.5

        cList.push({
          vel: new THREE.Vector3(
            Math.cos(theta) * radial * speed,
            up * speed,
            Math.sin(theta) * radial * speed * 0.7,
          ),
          rot: new THREE.Euler(rand() * 6, rand() * 6, rand() * 6),
          rotVel: new THREE.Vector3(
            (rand() - 0.5) * 7,
            (rand() - 0.5) * 7,
            (rand() - 0.5) * 7,
          ),
          scale: 0.7 + rand() * 0.85,
          swayPhase: rand() * Math.PI * 2,
        })
        cColors.push(
          new THREE.Color(
            CONFETTI_PALETTE[Math.floor(rand() * CONFETTI_PALETTE.length)],
          ),
        )
      }

      const bPositions = new Float32Array(burstParticleCount * 3)
      const bColors = new Float32Array(burstParticleCount * 3)
      const bVels: THREE.Vector3[] = []
      const cTemp = new THREE.Color()

      for (let i = 0; i < burstParticleCount; i++) {
        const i3 = i * 3
        bPositions[i3] = CLUSTER_CENTER.x
        bPositions[i3 + 1] = CLUSTER_CENTER.y
        bPositions[i3 + 2] = CLUSTER_CENTER.z

        const theta = rand() * Math.PI * 2
        const phi = Math.acos(2 * rand() - 1)
        const speed = 2.5 + rand() * 7.2
        bVels.push(
          new THREE.Vector3(
            Math.sin(phi) * Math.cos(theta) * speed,
            Math.cos(phi) * speed * 0.85 + 1.2,
            Math.sin(phi) * Math.sin(theta) * speed,
          ),
        )

        cTemp.set(CONFETTI_PALETTE[Math.floor(rand() * CONFETTI_PALETTE.length)])
        bColors[i3] = cTemp.r
        bColors[i3 + 1] = cTemp.g
        bColors[i3 + 2] = cTemp.b
      }

      const bGeo = new THREE.BufferGeometry()
      bGeo.setAttribute('position', new THREE.BufferAttribute(bPositions, 3))
      bGeo.setAttribute('color', new THREE.BufferAttribute(bColors, 3))

      return {
        balloons: bList,
        confettiItems: cList,
        confettiColors: cColors,
        burstGeometry: bGeo,
        burstVelocities: bVels,
      }
    }, [balloonCount, burstParticleCount, confettiCount, runId])

  // Reset timeline on replay
  useEffect(() => {
    elapsedRef.current = 0
    blastTriggeredRef.current = false
  }, [runId])

  // Apply per-instance confetti colors
  useEffect(() => {
    const mesh = confettiMeshRef.current
    if (!mesh) return
    for (let i = 0; i < confettiColors.length; i++) {
      mesh.setColorAt(i, confettiColors[i])
    }
    if (mesh.instanceColor) {
      mesh.instanceColor.needsUpdate = true
    }
  }, [confettiColors])

  // Dispose geometries and materials cleanly
  useEffect(() => {
    return () => {
      balloonGeometry.dispose()
      stringGeometry.dispose()
      confettiGeometry.dispose()
      burstTexture.dispose()
      stringMaterial.dispose()
      for (const m of shadeMaterials) {
        m.dispose()
      }
    }
  }, [
    balloonGeometry,
    burstTexture,
    confettiGeometry,
    shadeMaterials,
    stringGeometry,
    stringMaterial,
  ])

  useEffect(() => {
    return () => {
      burstGeometry.dispose()
    }
  }, [burstGeometry])

  useFrame((_, delta) => {
    const dt = Math.min(0.05, delta)
    elapsedRef.current += dt
    const t = elapsedRef.current

    if (!blastTriggeredRef.current && t >= BLAST_TIME_SEC) {
      blastTriggeredRef.current = true
      onBlastStartRef.current()
    }

    const temp = tempPosRef.current

    // 1. Update balloons (Gather -> Blast Scatter -> Gentle Float)
    for (let i = 0; i < balloons.length; i++) {
      const b = balloons[i]
      const group = balloonGroupRefs.current[i]
      if (!group) continue

      if (t < BLAST_TIME_SEC) {
        const gatherT = Math.max(
          0,
          Math.min(1, (t - GATHER_START_SEC) / (BLAST_TIME_SEC - GATHER_START_SEC)),
        )
        // Smooth cubic ease-in-out
        const eased =
          gatherT < 0.5
            ? 4 * gatherT * gatherT * gatherT
            : 1 - Math.pow(-2 * gatherT + 2, 3) / 2

        temp.lerpVectors(b.startPos, b.gatherPos, eased)
        temp.y += Math.sin(t * 2.2 + b.phase) * 0.12
        const introScale = Math.min(1, t / 0.65)
        group.position.copy(temp)
        group.scale.setScalar(b.scale * introScale)
        group.rotation.set(
          Math.sin(t * 1.4 + b.phase) * 0.08,
          t * b.spinSpeed,
          Math.cos(t * 1.2 + b.phase) * 0.08,
        )
      } else {
        const postT = t - BLAST_TIME_SEC
        // Analytical air-drag scatter displacement: integral of v0 * exp(-k*s) ds
        const drag = 1.65
        const travelFactor = (1 - Math.exp(-drag * postT)) / drag

        temp.copy(b.gatherPos).addScaledVector(b.scatterVel, travelFactor)
        // Add buoyant gentle float after blast
        if (b.isKeeper) {
          temp.addScaledVector(b.floatDrift, postT * 0.95)
          temp.x += Math.sin(postT * 0.9 + b.phase) * 0.45
          // Wrap floating keeper balloons gently if they drift very high
          if (temp.y > 10.5) {
            temp.y = -0.8 + ((temp.y + 0.8) % 11.3)
          }
        } else {
          temp.y += postT * 0.35
        }

        group.position.copy(temp)
        group.scale.setScalar(b.scale)
        group.rotation.set(
          Math.sin(t * 1.8 + b.phase) * 0.14,
          t * b.spinSpeed,
          Math.cos(t * 1.5 + b.phase) * 0.14,
        )
      }
    }

    // 2. Blast flash light pulse
    if (flashLightRef.current) {
      if (t >= BLAST_TIME_SEC) {
        const postT = t - BLAST_TIME_SEC
        flashLightRef.current.intensity = 18 * Math.exp(-postT * 2.8)
      } else {
        const preGlow = Math.max(0, (t - GATHER_START_SEC) / (BLAST_TIME_SEC - GATHER_START_SEC))
        flashLightRef.current.intensity = 1.5 + preGlow * 4.5
      }
    }

    // 3. Confetti & glowing burst particles after blast
    const postT = Math.max(0, t - BLAST_TIME_SEC)
    const showBurst = t >= BLAST_TIME_SEC

    if (confettiMeshRef.current && confettiMatRef.current) {
      confettiMeshRef.current.visible = showBurst
      if (showBurst) {
        confettiMatRef.current.opacity = Math.min(0.92, postT * 3.5)
        const dummy = dummyRef.current
        const cDrag = 1.9
        const cTravel = (1 - Math.exp(-cDrag * postT)) / cDrag

        for (let i = 0; i < confettiItems.length; i++) {
          const item = confettiItems[i]
          const x =
            CLUSTER_CENTER.x +
            item.vel.x * cTravel +
            Math.sin(postT * 1.7 + item.swayPhase) * 0.35
          let y =
            CLUSTER_CENTER.y +
            item.vel.y * cTravel -
            postT * postT * 0.16 -
            postT * 0.45
          if (y < -0.5) {
            y = 9.5 - ((-y) % 10.0)
          }
          const z = CLUSTER_CENTER.z + item.vel.z * cTravel

          dummy.position.set(x, y, z)
          dummy.rotation.set(
            item.rot.x + item.rotVel.x * postT,
            item.rot.y + item.rotVel.y * postT,
            item.rot.z + item.rotVel.z * postT,
          )
          dummy.scale.setScalar(item.scale)
          dummy.updateMatrix()
          confettiMeshRef.current.setMatrixAt(i, dummy.matrix)
        }
        confettiMeshRef.current.instanceMatrix.needsUpdate = true
      }
    }

    if (burstPointsRef.current && burstMatRef.current) {
      burstPointsRef.current.visible = showBurst
      if (showBurst) {
        const bDrag = 1.4
        const bTravel = (1 - Math.exp(-bDrag * postT)) / bDrag
        const posAttr = burstPointsRef.current.geometry.getAttribute(
          'position',
        ) as THREE.BufferAttribute
        const arr = posAttr.array as Float32Array

        for (let i = 0; i < burstVelocities.length; i++) {
          const v = burstVelocities[i]
          const i3 = i * 3
          arr[i3] = CLUSTER_CENTER.x + v.x * bTravel
          arr[i3 + 1] = CLUSTER_CENTER.y + v.y * bTravel - postT * 0.28
          arr[i3 + 2] = CLUSTER_CENTER.z + v.z * bTravel
        }
        posAttr.needsUpdate = true
        burstMatRef.current.opacity = Math.max(0.18, 0.95 * Math.exp(-postT * 0.32))
      }
    }
  })

  return (
    <group>
      <pointLight
        ref={flashLightRef}
        position={[CLUSTER_CENTER.x, CLUSTER_CENTER.y, CLUSTER_CENTER.z]}
        color="#67e8f9"
        intensity={1.5}
        distance={26}
        decay={2}
      />

      {balloons.map((b, i) => (
        <group
          key={`${runId}-${i}`}
          ref={(el) => {
            balloonGroupRefs.current[i] = el
          }}
          position={[b.startPos.x, b.startPos.y, b.startPos.z]}
          scale={b.scale}
        >
          <mesh
            geometry={balloonGeometry}
            material={shadeMaterials[b.shadeIndex]}
          />
          <mesh
            geometry={stringGeometry}
            material={stringMaterial}
            position={[0, -1.12, 0]}
          />
        </group>
      ))}

      {/* Small blue confetti burst */}
      <instancedMesh
        ref={confettiMeshRef}
        args={[confettiGeometry, undefined, confettiCount]}
        visible={false}
        frustumCulled={false}
      >
        <meshStandardMaterial
          ref={confettiMatRef}
          color="#ffffff"
          emissive="#0ea5e9"
          emissiveIntensity={0.65}
          roughness={0.25}
          metalness={0.55}
          side={THREE.DoubleSide}
          transparent
          opacity={0}
        />
      </instancedMesh>

      {/* Glowing burst particles */}
      <points
        ref={burstPointsRef}
        geometry={burstGeometry}
        visible={false}
        frustumCulled={false}
      >
        <pointsMaterial
          ref={burstMatRef}
          map={burstTexture}
          size={0.26}
          sizeAttenuation
          transparent
          opacity={0}
          vertexColors
          depthWrite={false}
          blending={THREE.AdditiveBlending}
        />
      </points>
    </group>
  )
}
