import { useFrame, type ThreeEvent } from '@react-three/fiber'
import { useEffect, useMemo, useRef, useState } from 'react'
import * as THREE from 'three'
import { EXPERIENCE_CONFIG } from '../config/experience'

export type CakePhase =
  | 'candles'
  | 'extinguishing'
  | 'wish'
  | 'ready-to-cut'
  | 'cut-complete'

interface BirthdayCake3DProps {
  phase: CakePhase
  runId: number
  isMobile: boolean
  onCutComplete: () => void
}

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
 * Generates a realistic layered sponge + blue buttercream cake cross-section texture.
 */
function createLayeredSliceTexture(): THREE.CanvasTexture {
  const w = 128
  const h = 128
  const canvas = document.createElement('canvas')
  canvas.width = w
  canvas.height = h
  const ctx = canvas.getContext('2d')

  if (ctx) {
    // Outer white frosting rim
    ctx.fillStyle = '#f8fafc'
    ctx.fillRect(0, 0, w, h)

    // Moist ivory sponge bands + glacier-blue cream filling layers
    const layers = [
      { y: 10, height: 24, color: '#fef3c7' },
      { y: 34, height: 12, color: '#38bdf8' },
      { y: 46, height: 26, color: '#fde68a' },
      { y: 72, height: 12, color: '#0ea5e9' },
      { y: 84, height: 32, color: '#fef3c7' },
    ]
    for (const layer of layers) {
      ctx.fillStyle = layer.color
      ctx.fillRect(8, layer.y, w - 16, layer.height)
    }

    // Subtle crumb speckles
    const rand = createSeededRandom(2121)
    ctx.fillStyle = 'rgba(217, 119, 6, 0.14)'
    for (let i = 0; i < 80; i++) {
      ctx.fillRect(10 + rand() * (w - 20), 12 + rand() * (h - 24), 2, 2)
    }
  }

  const tex = new THREE.CanvasTexture(canvas)
  tex.needsUpdate = true
  return tex
}

function createSoftParticleTexture(): THREE.CanvasTexture {
  const size = 48
  const canvas = document.createElement('canvas')
  canvas.width = size
  canvas.height = size
  const ctx = canvas.getContext('2d')
  if (ctx) {
    const c = size / 2
    const grad = ctx.createRadialGradient(c, c, 0, c, c, c)
    grad.addColorStop(0, 'rgba(255,255,255,1)')
    grad.addColorStop(0.35, 'rgba(186,230,253,0.75)')
    grad.addColorStop(1, 'rgba(56,189,248,0)')
    ctx.fillStyle = grad
    ctx.fillRect(0, 0, size, size)
  }
  const tex = new THREE.CanvasTexture(canvas)
  tex.needsUpdate = true
  return tex
}

/**
 * Generates seamless left/right frosting nameplate textures displaying the
 * honoree's name centered across the front seam of the cake's bottom tier.
 */
function createCakeNameTextures(name: string): {
  leftNameTexture: THREE.CanvasTexture
  rightNameTexture: THREE.CanvasTexture
} {
  const fullW = 1024
  const fullH = 256
  const canvas = document.createElement('canvas')
  canvas.width = fullW
  canvas.height = fullH
  const ctx = canvas.getContext('2d')

  if (ctx) {
    // Rounded frosted pearl plaque with subtle blue piping border
    const padX = 72
    const padY = 26
    const w = fullW - padX * 2
    const h = fullH - padY * 2
    const r = 46

    const drawRoundedRect = (x: number, y: number, rw: number, rh: number, rad: number) => {
      ctx.beginPath()
      ctx.moveTo(x + rad, y)
      ctx.lineTo(x + rw - rad, y)
      ctx.quadraticCurveTo(x + rw, y, x + rw, y + rad)
      ctx.lineTo(x + rw, y + rh - rad)
      ctx.quadraticCurveTo(x + rw, y + rh, x + rw - rad, y + rh)
      ctx.lineTo(x + rad, y + rh)
      ctx.quadraticCurveTo(x, y + rh, x, y + rh - rad)
      ctx.lineTo(x, y + rad)
      ctx.quadraticCurveTo(x, y, x + rad, y)
      ctx.closePath()
    }

    drawRoundedRect(padX, padY, w, h, r)
    const grad = ctx.createLinearGradient(padX, padY, padX, padY + h)
    grad.addColorStop(0, '#ffffff')
    grad.addColorStop(0.55, '#f0f9ff')
    grad.addColorStop(1, '#e0f2fe')
    ctx.fillStyle = grad
    ctx.fill()

    // Outer & inner royal-blue icing border
    ctx.lineWidth = 6
    ctx.strokeStyle = '#38bdf8'
    ctx.stroke()

    drawRoundedRect(padX + 12, padY + 12, w - 24, h - 24, r - 10)
    ctx.lineWidth = 2.5
    ctx.strokeStyle = 'rgba(2, 132, 199, 0.45)'
    ctx.stroke()

    // Draw small piped heart accents on both ends
    const drawHeart = (cx: number, cy: number, size: number, color: string) => {
      ctx.save()
      ctx.translate(cx, cy)
      ctx.scale(size, size)
      ctx.beginPath()
      ctx.moveTo(0, 0.35)
      ctx.bezierCurveTo(-0.55, -0.1, -1.0, -0.55, -0.5, -0.95)
      ctx.bezierCurveTo(-0.15, -1.2, 0, -0.8, 0, -0.65)
      ctx.bezierCurveTo(0, -0.8, 0.15, -1.2, 0.5, -0.95)
      ctx.bezierCurveTo(1.0, -0.55, 0.55, -0.1, 0, 0.35)
      ctx.closePath()
      ctx.fillStyle = color
      ctx.fill()
      ctx.restore()
    }
    drawHeart(padX + 58, fullH / 2 + 6, 17, '#0ea5e9')
    drawHeart(fullW - padX - 58, fullH / 2 + 6, 17, '#0ea5e9')

    // Elegant royal-blue icing lettering split cleanly around center seam (x = 512)
    ctx.font = 'italic 700 84px Georgia, "Times New Roman", serif'
    ctx.textBaseline = 'middle'
    ctx.shadowColor = 'rgba(14, 165, 233, 0.28)'
    ctx.shadowBlur = 10
    ctx.shadowOffsetY = 2
    ctx.fillStyle = '#0369a1'

    const parts = name.trim().split(/\s+/)
    if (parts.length >= 2) {
      const splitIdx = Math.ceil(parts.length / 2)
      const leftText = parts.slice(0, splitIdx).join(' ')
      const rightText = parts.slice(splitIdx).join(' ')
      ctx.textAlign = 'right'
      ctx.fillText(leftText, fullW / 2 - 14, fullH / 2 + 4)
      ctx.textAlign = 'left'
      ctx.fillText(rightText, fullW / 2 + 14, fullH / 2 + 4)
    } else {
      ctx.textAlign = 'center'
      ctx.fillText(name, fullW / 2, fullH / 2 + 4)
    }
  }

  const makeHalfTexture = (sx: number) => {
    const halfCanvas = document.createElement('canvas')
    halfCanvas.width = fullW / 2
    halfCanvas.height = fullH
    const hCtx = halfCanvas.getContext('2d')
    if (hCtx) {
      hCtx.drawImage(canvas, sx, 0, fullW / 2, fullH, 0, 0, fullW / 2, fullH)
    }
    const tex = new THREE.CanvasTexture(halfCanvas)
    tex.colorSpace = THREE.SRGBColorSpace
    tex.needsUpdate = true
    return tex
  }

  return {
    leftNameTexture: makeHalfTexture(0),
    rightNameTexture: makeHalfTexture(fullW / 2),
  }
}

function createNumeral2Geometry(): THREE.ExtrudeGeometry {
  const s = new THREE.Shape()
  s.moveTo(-0.14, 0.19)
  s.bezierCurveTo(-0.14, 0.34, 0.14, 0.34, 0.14, 0.16)
  s.bezierCurveTo(0.14, 0.03, -0.06, -0.09, -0.14, -0.22)
  s.lineTo(0.15, -0.22)
  s.lineTo(0.15, -0.15)
  s.lineTo(-0.04, -0.15)
  s.bezierCurveTo(0.05, -0.04, 0.21, 0.05, 0.21, 0.17)
  s.bezierCurveTo(0.21, 0.4, -0.21, 0.4, -0.21, 0.19)
  s.closePath()

  const geo = new THREE.ExtrudeGeometry(s, {
    depth: 0.06,
    bevelEnabled: true,
    bevelSize: 0.015,
    bevelThickness: 0.015,
    bevelSegments: 4,
    curveSegments: 16,
  })
  geo.center()
  return geo
}

function createNumeral1Geometry(): THREE.ExtrudeGeometry {
  const s = new THREE.Shape()
  s.moveTo(-0.07, 0.17)
  s.lineTo(0.01, 0.26)
  s.lineTo(0.07, 0.26)
  s.lineTo(0.07, -0.18)
  s.lineTo(0.14, -0.18)
  s.lineTo(0.14, -0.25)
  s.lineTo(-0.11, -0.25)
  s.lineTo(-0.11, -0.18)
  s.lineTo(-0.03, -0.18)
  s.lineTo(-0.03, 0.13)
  s.lineTo(-0.1, 0.1)
  s.closePath()

  const geo = new THREE.ExtrudeGeometry(s, {
    depth: 0.06,
    bevelEnabled: true,
    bevelSize: 0.015,
    bevelThickness: 0.015,
    bevelSegments: 4,
    curveSegments: 8,
  })
  geo.center()
  return geo
}

const CANDLE_SPOTS: Array<{ x: number; z: number; delay: number }> = [
  { x: -0.66, z: 0.26, delay: 0.0 },
  { x: -0.36, z: -0.44, delay: 0.14 },
  { x: 0.18, z: -0.52, delay: 0.28 },
  { x: 0.62, z: -0.16, delay: 0.42 },
  { x: 0.44, z: 0.46, delay: 0.56 },
]

interface CakeCandleProps {
  spot: { x: number; z: number }
  idx: number
  setFlameRef: (el: THREE.Mesh | null) => void
  setLightRef: (el: THREE.PointLight | null) => void
}

function CakeCandle({ spot, idx, setFlameRef, setLightRef }: CakeCandleProps) {
  return (
    <group position={[spot.x, 1.54, spot.z]}>
      <mesh position={[0, 0.21, 0]}>
        <cylinderGeometry args={[0.036, 0.04, 0.42, 12]} />
        <meshStandardMaterial
          color={idx % 2 === 0 ? '#7dd3fc' : '#f8fafc'}
          roughness={0.3}
        />
      </mesh>
      <mesh position={[0, 0.44, 0]}>
        <cylinderGeometry args={[0.008, 0.008, 0.05, 6]} />
        <meshBasicMaterial color="#1e293b" />
      </mesh>
      <mesh ref={setFlameRef} position={[0, 0.52, 0]}>
        <sphereGeometry args={[1, 12, 12]} />
        <meshBasicMaterial color="#fef08a" />
      </mesh>
      <pointLight
        ref={setLightRef}
        position={[0, 0.56, 0]}
        color="#fde68a"
        intensity={1.2}
        distance={4.5}
        decay={2}
      />
    </group>
  )
}

const SMOKE_PER_CANDLE = 14

/**
 * Tiered blue-and-white 21st birthday cake with "21" topper, 5 glowing candles,
 * rising smoke wisps when blown out, interactive cutting knife, splitting halves,
 * and a layered slice reveal.
 */
export function BirthdayCake3D({
  phase,
  runId,
  isMobile,
  onCutComplete,
}: BirthdayCake3DProps) {
  const rootGroupRef = useRef<THREE.Group>(null)
  const leftHalfRef = useRef<THREE.Group>(null)
  const rightHalfRef = useRef<THREE.Group>(null)
  const sliceGroupRef = useRef<THREE.Group>(null)
  const knifeGroupRef = useRef<THREE.Group>(null)

  const flameRefs = useRef<(THREE.Mesh | null)[]>([])
  const flameLightRefs = useRef<(THREE.PointLight | null)[]>([])
  const smokePointsRef = useRef<THREE.Points>(null)
  const smokeMatRef = useRef<THREE.PointsMaterial>(null)
  const burstPointsRef = useRef<THREE.Points>(null)
  const burstMatRef = useRef<THREE.PointsMaterial>(null)

  const [isKnifeHovered, setIsKnifeHovered] = useState(false)

  const extinguishElapsedRef = useRef(0)
  const cutProgressRef = useRef(0)
  const cutCompletedRef = useRef(false)
  const isDraggingCutRef = useRef(false)
  const dragStartYRef = useRef(0)
  const burstElapsedRef = useRef(0)

  const sliceTexture = useMemo(() => createLayeredSliceTexture(), [])
  const particleTexture = useMemo(() => createSoftParticleTexture(), [])
  const { leftNameTexture, rightNameTexture } = useMemo(
    () => createCakeNameTextures(EXPERIENCE_CONFIG.honoreeName),
    [],
  )
  const num2Geo = useMemo(() => createNumeral2Geometry(), [])
  const num1Geo = useMemo(() => createNumeral1Geometry(), [])

  // Piping bead positions split cleanly across left (x < 0) and right (x >= 0) halves
  const { leftBeads, rightBeads } = useMemo(() => {
    const left: Array<[number, number, number]> = []
    const right: Array<[number, number, number]> = []

    const addRing = (count: number, radius: number, y: number) => {
      for (let i = 0; i < count; i++) {
        const theta = (i / count) * Math.PI * 2 + 0.08
        const x = Math.sin(theta) * radius
        const z = Math.cos(theta) * radius
        if (x < 0) {
          left.push([x, y, z])
        } else {
          right.push([x, y, z])
        }
      }
    }

    addRing(26, 1.56, 0.08)
    addRing(24, 1.52, 0.86)
    addRing(18, 1.03, 0.92)
    addRing(16, 1.0, 1.54)

    return { leftBeads: left, rightBeads: right }
  }, [])

  // Smoke particles above the 5 candles
  const { smokeGeometry, smokeSeeds } = useMemo(() => {
    const rand = createSeededRandom(9001 + runId)
    const total = CANDLE_SPOTS.length * SMOKE_PER_CANDLE
    const pos = new Float32Array(total * 3)
    const seeds: Array<{ vx: number; vz: number; speedY: number; phase: number }> = []

    for (let c = 0; c < CANDLE_SPOTS.length; c++) {
      const spot = CANDLE_SPOTS[c]
      for (let p = 0; p < SMOKE_PER_CANDLE; p++) {
        const idx = (c * SMOKE_PER_CANDLE + p) * 3
        pos[idx] = spot.x
        pos[idx + 1] = 2.02
        pos[idx + 2] = spot.z
        seeds.push({
          vx: (rand() - 0.5) * 0.25,
          vz: (rand() - 0.5) * 0.25,
          speedY: 0.45 + rand() * 0.45,
          phase: rand() * Math.PI * 2,
        })
      }
    }

    const geo = new THREE.BufferGeometry()
    geo.setAttribute('position', new THREE.BufferAttribute(pos, 3))
    return { smokeGeometry: geo, smokeSeeds: seeds }
  }, [runId])

  // Celebratory blue particles when the cake is cut
  const burstCount = isMobile ? 90 : 150
  const { burstGeometry, burstDirs } = useMemo(() => {
    const rand = createSeededRandom(334455 + runId)
    const pos = new Float32Array(burstCount * 3)
    const col = new Float32Array(burstCount * 3)
    const dirs: THREE.Vector3[] = []
    const palette = ['#e0f2fe', '#7dd3fc', '#38bdf8', '#22d3ee']
    const c = new THREE.Color()

    for (let i = 0; i < burstCount; i++) {
      const i3 = i * 3
      pos[i3] = 0
      pos[i3 + 1] = 1.2
      pos[i3 + 2] = 0.5

      const theta = rand() * Math.PI * 2
      const up = 0.25 + rand() * 0.85
      const speed = 1.4 + rand() * 3.2
      dirs.push(
        new THREE.Vector3(
          Math.cos(theta) * speed,
          up * speed,
          Math.sin(theta) * speed,
        ),
      )

      c.set(palette[Math.floor(rand() * palette.length)])
      col[i3] = c.r
      col[i3 + 1] = c.g
      col[i3 + 2] = c.b
    }

    const geo = new THREE.BufferGeometry()
    geo.setAttribute('position', new THREE.BufferAttribute(pos, 3))
    geo.setAttribute('color', new THREE.BufferAttribute(col, 3))
    return { burstGeometry: geo, burstDirs: dirs }
  }, [burstCount, runId])

  // Reset internal motion refs on replay
  useEffect(() => {
    extinguishElapsedRef.current = 0
    cutProgressRef.current = 0
    cutCompletedRef.current = false
    isDraggingCutRef.current = false
    burstElapsedRef.current = 0
    document.body.style.cursor = 'auto'
  }, [runId])

  useEffect(() => {
    return () => {
      sliceTexture.dispose()
      particleTexture.dispose()
      leftNameTexture.dispose()
      rightNameTexture.dispose()
      num2Geo.dispose()
      num1Geo.dispose()
      smokeGeometry.dispose()
      burstGeometry.dispose()
      document.body.style.cursor = 'auto'
    }
  }, [
    burstGeometry,
    leftNameTexture,
    num1Geo,
    num2Geo,
    particleTexture,
    rightNameTexture,
    sliceTexture,
    smokeGeometry,
  ])

  const triggerCutCompletion = () => {
    if (cutCompletedRef.current) return
    cutCompletedRef.current = true
    isDraggingCutRef.current = false
    document.body.style.cursor = 'auto'
    onCutComplete()
  }

  const handleKnifePointerDown = (e: ThreeEvent<PointerEvent>) => {
    if (phase !== 'ready-to-cut' || cutCompletedRef.current) return
    e.stopPropagation()
    isDraggingCutRef.current = true
    dragStartYRef.current = e.clientY
  }

  const handleKnifePointerMove = (e: ThreeEvent<PointerEvent>) => {
    if (phase !== 'ready-to-cut' || !isDraggingCutRef.current || cutCompletedRef.current) {
      return
    }
    e.stopPropagation()
    const dragDown = Math.max(0, e.clientY - dragStartYRef.current)
    const dragProgress = Math.min(1, dragDown / 90)
    cutProgressRef.current = Math.max(cutProgressRef.current, dragProgress)
    if (dragProgress >= 0.42) {
      triggerCutCompletion()
    }
  }

  const handleCakeOrKnifeClick = (e: ThreeEvent<MouseEvent>) => {
    if (phase !== 'ready-to-cut' || cutCompletedRef.current) return
    e.stopPropagation()
    triggerCutCompletion()
  }

  useEffect(() => {
    const stopDrag = () => {
      isDraggingCutRef.current = false
    }
    window.addEventListener('pointerup', stopDrag)
    return () => window.removeEventListener('pointerup', stopDrag)
  }, [])

  useFrame((state, delta) => {
    const dt = Math.min(0.05, delta)
    const t = state.clock.elapsedTime

    // Subtle serene rotation of the entire cake stand before cutting
    if (rootGroupRef.current) {
      const targetRot =
        phase === 'ready-to-cut' || phase === 'cut-complete'
          ? 0
          : Math.sin(t * 0.4) * 0.14
      rootGroupRef.current.rotation.y +=
        (targetRot - rootGroupRef.current.rotation.y) * Math.min(1, dt * 3)
    }

    // Candles flickering vs sequential extinguishing
    const isOut = phase !== 'candles'
    if (isOut) {
      extinguishElapsedRef.current += dt
    } else {
      extinguishElapsedRef.current = 0
    }

    for (let i = 0; i < CANDLE_SPOTS.length; i++) {
      const flame = flameRefs.current[i]
      const light = flameLightRefs.current[i]
      const delay = CANDLE_SPOTS[i].delay

      if (!isOut) {
        const flicker = 1 + Math.sin(t * 11 + i * 2.1) * 0.12
        if (flame) {
          flame.visible = true
          flame.scale.set(0.048 * flicker, 0.11 * flicker, 0.048 * flicker)
        }
        if (light) {
          light.intensity = 1.2 + Math.sin(t * 10 + i) * 0.2
        }
      } else {
        const localOut = Math.max(0, extinguishElapsedRef.current - delay)
        const remain = Math.max(0, 1 - localOut * 4.5)
        if (flame) {
          flame.visible = remain > 0.02
          flame.scale.setScalar(remain * 0.08)
        }
        if (light) {
          light.intensity = remain * 1.2
        }
      }
    }

    // Smoke wisps rising after candles are blown out
    if (smokePointsRef.current && smokeMatRef.current) {
      const showSmoke = isOut && extinguishElapsedRef.current < 3.4
      smokePointsRef.current.visible = showSmoke
      if (showSmoke) {
        const smokeAttr = smokePointsRef.current.geometry.getAttribute(
          'position',
        ) as THREE.BufferAttribute
        const arr = smokeAttr.array as Float32Array
        const st = extinguishElapsedRef.current

        for (let c = 0; c < CANDLE_SPOTS.length; c++) {
          const spot = CANDLE_SPOTS[c]
          const candleSt = Math.max(0, st - spot.delay)
          for (let p = 0; p < SMOKE_PER_CANDLE; p++) {
            const idx = c * SMOKE_PER_CANDLE + p
            const seed = smokeSeeds[idx]
            const life = Math.max(0, candleSt - p * 0.06)
            const i3 = idx * 3
            arr[i3] = spot.x + Math.sin(life * 2.5 + seed.phase) * 0.09 + seed.vx * life
            arr[i3 + 1] = 2.02 + life * seed.speedY
            arr[i3 + 2] = spot.z + Math.cos(life * 2.2 + seed.phase) * 0.09 + seed.vz * life
          }
        }
        smokeAttr.needsUpdate = true
        smokeMatRef.current.opacity = Math.max(0, 0.55 * (1 - st / 3.4))
      }
    }

    // Knife animation & cake splitting
    if (phase === 'cut-complete') {
      cutProgressRef.current = Math.min(1, cutProgressRef.current + dt * 2.4)
      burstElapsedRef.current += dt
    } else if (phase !== 'ready-to-cut') {
      cutProgressRef.current = 0
    }

    const cp = cutProgressRef.current
    const easedSplit =
      phase === 'cut-complete' ? Math.max(0, (cp - 0.35) / 0.65) : 0
    const smoothSplit = 1 - Math.pow(1 - easedSplit, 3)

    if (leftHalfRef.current && rightHalfRef.current) {
      leftHalfRef.current.position.x = -smoothSplit * 0.52
      leftHalfRef.current.rotation.y = smoothSplit * 0.08
      rightHalfRef.current.position.x = smoothSplit * 0.52
      rightHalfRef.current.rotation.y = -smoothSplit * 0.08
    }

    if (sliceGroupRef.current) {
      sliceGroupRef.current.visible = phase === 'cut-complete' && smoothSplit > 0.1
      sliceGroupRef.current.position.set(
        0,
        0.18 + smoothSplit * 0.25 + Math.sin(t * 1.4) * 0.03,
        0.2 + smoothSplit * 1.35,
      )
      sliceGroupRef.current.scale.setScalar(0.4 + smoothSplit * 0.6)
    }

    if (knifeGroupRef.current) {
      knifeGroupRef.current.visible =
        phase === 'ready-to-cut' || (phase === 'cut-complete' && cp < 0.95)
      if (phase === 'ready-to-cut') {
        const hoverLift = isKnifeHovered ? 0.1 : 0
        knifeGroupRef.current.position.set(
          0,
          2.25 - cp * 1.35 + Math.sin(t * 2.2) * 0.06 + hoverLift,
          0.55,
        )
        knifeGroupRef.current.rotation.set(-0.22 - cp * 0.25, 0, -0.08)
      } else if (phase === 'cut-complete') {
        knifeGroupRef.current.position.set(0, 2.25 - cp * 1.55, 0.55)
        knifeGroupRef.current.rotation.set(-0.45, 0, -0.05)
      }
    }

    // Celebratory blue sparkle burst on slice reveal
    if (burstPointsRef.current && burstMatRef.current) {
      const showBurst = phase === 'cut-complete' && burstElapsedRef.current < 3.2
      burstPointsRef.current.visible = showBurst
      if (showBurst) {
        const bt = burstElapsedRef.current
        const drag = 1.6
        const travel = (1 - Math.exp(-drag * bt)) / drag
        const posAttr = burstPointsRef.current.geometry.getAttribute(
          'position',
        ) as THREE.BufferAttribute
        const arr = posAttr.array as Float32Array
        for (let i = 0; i < burstDirs.length; i++) {
          const d = burstDirs[i]
          const i3 = i * 3
          arr[i3] = d.x * travel
          arr[i3 + 1] = 1.2 + d.y * travel - bt * 0.35
          arr[i3 + 2] = 0.5 + d.z * travel
        }
        posAttr.needsUpdate = true
        burstMatRef.current.opacity = Math.max(0, 0.9 * (1 - bt / 3.2))
      }
    }
  })

  return (
    <group ref={rootGroupRef} position={[0, 0.35, 0]}>
      {/* Frosted pearl-white cake pedestal stand */}
      <mesh position={[0, -0.1, 0]}>
        <cylinderGeometry args={[2.05, 2.15, 0.14, 48]} />
        <meshStandardMaterial
          color="#e0f2fe"
          metalness={0.35}
          roughness={0.22}
        />
      </mesh>
      <mesh position={[0, -0.03, 0]} rotation={[Math.PI / 2, 0, 0]}>
        <torusGeometry args={[2.06, 0.03, 12, 48]} />
        <meshStandardMaterial
          color="#38bdf8"
          emissive="#0284c7"
          emissiveIntensity={0.35}
          metalness={0.7}
          roughness={0.2}
        />
      </mesh>
      <mesh position={[0, -0.45, 0]}>
        <cylinderGeometry args={[0.42, 0.72, 0.58, 32]} />
        <meshStandardMaterial color="#bae6fd" metalness={0.35} roughness={0.25} />
      </mesh>

      {/* LEFT HALF OF CAKE (x < 0) */}
      <group ref={leftHalfRef}>
        {/* Bottom tier left */}
        <mesh position={[0, 0.43, 0]}>
          <cylinderGeometry args={[1.6, 1.6, 0.86, 32, 1, false, Math.PI, Math.PI]} />
          <meshStandardMaterial color="#f8fafc" roughness={0.32} metalness={0.05} />
        </mesh>
        <mesh position={[-0.002, 0.43, 0]} rotation={[0, Math.PI / 2, 0]}>
          <planeGeometry args={[3.2, 0.86]} />
          <meshStandardMaterial map={sliceTexture} roughness={0.65} />
        </mesh>
        {/* Bottom tier blue ribbon left */}
        <mesh position={[0, 0.12, 0]}>
          <cylinderGeometry args={[1.615, 1.615, 0.14, 32, 1, true, Math.PI, Math.PI]} />
          <meshStandardMaterial color="#0284c7" roughness={0.28} metalness={0.25} side={THREE.DoubleSide} />
        </mesh>
        {/* Honoree nameplate left half ("Selva") */}
        <mesh position={[0, 0.51, 0]}>
          <cylinderGeometry args={[1.618, 1.618, 0.44, 24, 1, true, Math.PI * 2 - 0.62, 0.62]} />
          <meshStandardMaterial
            map={leftNameTexture}
            alphaTest={0.05}
            roughness={0.28}
            metalness={0.08}
          />
        </mesh>

        {/* Top tier left */}
        <mesh position={[0, 1.2, 0]}>
          <cylinderGeometry args={[1.04, 1.04, 0.68, 32, 1, false, Math.PI, Math.PI]} />
          <meshStandardMaterial color="#e0f2fe" roughness={0.3} metalness={0.06} />
        </mesh>
        <mesh position={[-0.002, 1.2, 0]} rotation={[0, Math.PI / 2, 0]}>
          <planeGeometry args={[2.08, 0.68]} />
          <meshStandardMaterial map={sliceTexture} roughness={0.65} />
        </mesh>
        {/* Top tier blue ribbon left */}
        <mesh position={[0, 0.94, 0]}>
          <cylinderGeometry args={[1.055, 1.055, 0.12, 32, 1, true, Math.PI, Math.PI]} />
          <meshStandardMaterial color="#38bdf8" roughness={0.25} metalness={0.3} side={THREE.DoubleSide} />
        </mesh>

        {/* Left piping pearls */}
        {leftBeads.map((pos, idx) => (
          <mesh key={idx} position={pos}>
            <sphereGeometry args={[0.055, 10, 10]} />
            <meshStandardMaterial color="#7dd3fc" roughness={0.25} metalness={0.15} />
          </mesh>
        ))}

        {/* "2" of 21 Topper */}
        <mesh geometry={num2Geo} position={[-0.22, 1.92, 0]}>
          <meshStandardMaterial
            color="#bae6fd"
            emissive="#0ea5e9"
            emissiveIntensity={0.45}
            metalness={0.75}
            roughness={0.18}
          />
        </mesh>
        <mesh position={[-0.22, 1.65, 0]}>
          <cylinderGeometry args={[0.015, 0.015, 0.25, 8]} />
          <meshStandardMaterial color="#e0f2fe" metalness={0.8} roughness={0.2} />
        </mesh>

        {/* Left-half birthday candles */}
        {CANDLE_SPOTS.map((spot, idx) =>
          spot.x < 0 ? (
            <CakeCandle
              key={idx}
              spot={spot}
              idx={idx}
              setFlameRef={(el) => {
                flameRefs.current[idx] = el
              }}
              setLightRef={(el) => {
                flameLightRefs.current[idx] = el
              }}
            />
          ) : null,
        )}
      </group>

      {/* RIGHT HALF OF CAKE (x >= 0) */}
      <group ref={rightHalfRef}>
        {/* Bottom tier right */}
        <mesh position={[0, 0.43, 0]}>
          <cylinderGeometry args={[1.6, 1.6, 0.86, 32, 1, false, 0, Math.PI]} />
          <meshStandardMaterial color="#f8fafc" roughness={0.32} metalness={0.05} />
        </mesh>
        <mesh position={[0.002, 0.43, 0]} rotation={[0, -Math.PI / 2, 0]}>
          <planeGeometry args={[3.2, 0.86]} />
          <meshStandardMaterial map={sliceTexture} roughness={0.65} />
        </mesh>
        {/* Bottom tier blue ribbon right */}
        <mesh position={[0, 0.12, 0]}>
          <cylinderGeometry args={[1.615, 1.615, 0.14, 32, 1, true, 0, Math.PI]} />
          <meshStandardMaterial color="#0284c7" roughness={0.28} metalness={0.25} side={THREE.DoubleSide} />
        </mesh>
        {/* Honoree nameplate right half ("Laxmi") */}
        <mesh position={[0, 0.51, 0]}>
          <cylinderGeometry args={[1.618, 1.618, 0.44, 24, 1, true, 0, 0.62]} />
          <meshStandardMaterial
            map={rightNameTexture}
            alphaTest={0.05}
            roughness={0.28}
            metalness={0.08}
          />
        </mesh>

        {/* Top tier right */}
        <mesh position={[0, 1.2, 0]}>
          <cylinderGeometry args={[1.04, 1.04, 0.68, 32, 1, false, 0, Math.PI]} />
          <meshStandardMaterial color="#e0f2fe" roughness={0.3} metalness={0.06} />
        </mesh>
        <mesh position={[0.002, 1.2, 0]} rotation={[0, -Math.PI / 2, 0]}>
          <planeGeometry args={[2.08, 0.68]} />
          <meshStandardMaterial map={sliceTexture} roughness={0.65} />
        </mesh>
        {/* Top tier blue ribbon right */}
        <mesh position={[0, 0.94, 0]}>
          <cylinderGeometry args={[1.055, 1.055, 0.12, 32, 1, true, 0, Math.PI]} />
          <meshStandardMaterial color="#38bdf8" roughness={0.25} metalness={0.3} side={THREE.DoubleSide} />
        </mesh>

        {/* Right piping pearls */}
        {rightBeads.map((pos, idx) => (
          <mesh key={idx} position={pos}>
            <sphereGeometry args={[0.055, 10, 10]} />
            <meshStandardMaterial color="#7dd3fc" roughness={0.25} metalness={0.15} />
          </mesh>
        ))}

        {/* "1" of 21 Topper */}
        <mesh geometry={num1Geo} position={[0.22, 1.92, 0]}>
          <meshStandardMaterial
            color="#bae6fd"
            emissive="#0ea5e9"
            emissiveIntensity={0.45}
            metalness={0.75}
            roughness={0.18}
          />
        </mesh>
        <mesh position={[0.22, 1.65, 0]}>
          <cylinderGeometry args={[0.015, 0.015, 0.25, 8]} />
          <meshStandardMaterial color="#e0f2fe" metalness={0.8} roughness={0.2} />
        </mesh>

        {/* Right-half birthday candles */}
        {CANDLE_SPOTS.map((spot, idx) =>
          spot.x >= 0 ? (
            <CakeCandle
              key={idx}
              spot={spot}
              idx={idx}
              setFlameRef={(el) => {
                flameRefs.current[idx] = el
              }}
              setLightRef={(el) => {
                flameLightRefs.current[idx] = el
              }}
            />
          ) : null,
        )}
      </group>

      {/* Gentle rising smoke wisps when candles blow out */}
      <points ref={smokePointsRef} geometry={smokeGeometry} visible={false} frustumCulled={false}>
        <pointsMaterial
          ref={smokeMatRef}
          map={particleTexture}
          size={0.22}
          sizeAttenuation
          color="#cbd5e1"
          transparent
          opacity={0}
          depthWrite={false}
        />
      </points>

      {/* Revealed Layered Cake Slice */}
      <group ref={sliceGroupRef} visible={false}>
        {/* Mini porcelain plate */}
        <mesh position={[0, -0.05, 0.55]}>
          <cylinderGeometry args={[0.72, 0.58, 0.05, 28]} />
          <meshStandardMaterial color="#e0f2fe" roughness={0.2} metalness={0.3} />
        </mesh>
        {/* Slice wedge (outer curved crust + two layered cut faces) */}
        <mesh position={[0, 0.3, 0]}>
          <cylinderGeometry args={[0.92, 0.92, 0.62, 16, 1, false, -0.28, 0.56]} />
          <meshStandardMaterial color="#f8fafc" roughness={0.3} />
        </mesh>
        <mesh position={[-0.12, 0.3, 0.44]} rotation={[0, -Math.PI / 2 + 0.28, 0]}>
          <planeGeometry args={[0.92, 0.62]} />
          <meshStandardMaterial map={sliceTexture} roughness={0.6} side={THREE.DoubleSide} />
        </mesh>
        <mesh position={[0.12, 0.3, 0.44]} rotation={[0, Math.PI / 2 - 0.28, 0]}>
          <planeGeometry args={[0.92, 0.62]} />
          <meshStandardMaterial map={sliceTexture} roughness={0.6} side={THREE.DoubleSide} />
        </mesh>
        <mesh position={[0, 0.65, 0.56]}>
          <sphereGeometry args={[0.08, 12, 12]} />
          <meshStandardMaterial color="#38bdf8" emissive="#0284c7" emissiveIntensity={0.35} />
        </mesh>
      </group>

      {/* Interactive Cake-Cutting Knife */}
      <group
        ref={knifeGroupRef}
        visible={false}
        onPointerDown={handleKnifePointerDown}
        onPointerMove={handleKnifePointerMove}
        onClick={handleCakeOrKnifeClick}
        onPointerOver={(e) => {
          if (phase !== 'ready-to-cut') return
          e.stopPropagation()
          setIsKnifeHovered(true)
          document.body.style.cursor = 'pointer'
        }}
        onPointerOut={() => {
          setIsKnifeHovered(false)
          document.body.style.cursor = 'auto'
        }}
      >
        {/* Invisible easy-tap hit box around knife & cake top */}
        <mesh position={[0, -0.45, -0.25]}>
          <boxGeometry args={[2.6, 2.2, 2.2]} />
          <meshBasicMaterial transparent opacity={0} depthWrite={false} />
        </mesh>
        {/* Silver blade */}
        <mesh position={[0, 0, -0.42]} rotation={[Math.PI / 2, 0, 0]}>
          <boxGeometry args={[0.04, 1.35, 0.22]} />
          <meshStandardMaterial color="#f1f5f9" metalness={0.92} roughness={0.14} />
        </mesh>
        {/* Sapphire-blue handle */}
        <mesh position={[0, 0.04, 0.45]} rotation={[Math.PI / 2, 0, 0]}>
          <cylinderGeometry args={[0.075, 0.09, 0.58, 14]} />
          <meshStandardMaterial
            color="#0284c7"
            emissive="#38bdf8"
            emissiveIntensity={phase === 'ready-to-cut' && isKnifeHovered ? 0.55 : 0.25}
            metalness={0.45}
            roughness={0.22}
          />
        </mesh>
      </group>

      {/* Celebratory blue particles when cake is cut */}
      <points ref={burstPointsRef} geometry={burstGeometry} visible={false} frustumCulled={false}>
        <pointsMaterial
          ref={burstMatRef}
          map={particleTexture}
          size={0.24}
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
