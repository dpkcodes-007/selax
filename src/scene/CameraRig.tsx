import { useFrame, useThree } from '@react-three/fiber'
import { animate, useMotionValue, useSpring } from 'framer-motion'
import { useEffect, useRef } from 'react'
import * as THREE from 'three'
import { playCameraWhoosh } from '../audio/soundManager'
import type { HeartMemory } from '../data/memories'
import {
  DEFAULT_CAMERA_POSITION,
  DEFAULT_CAMERA_TARGET,
} from './cameraConstants'
import type { FinalePhase } from './finaleTypes'

const FINALE_CAMERA_POSITION: [number, number, number] = [0, 2.65, 11.4]
const FINALE_CAMERA_TARGET: [number, number, number] = [0, 2.35, 0]

const MIN_ZOOM_OFFSET = -5.0
const MAX_ZOOM_OFFSET = 7.0
const CAMERA_EASE: [number, number, number, number] = [0.22, 1, 0.36, 1]

interface CameraRigProps {
  selectedMemory: HeartMemory | null
  finalePhase: FinalePhase
  onZoomComplete: () => void
}

/**
 * First-person-like camera rig supporting desktop mouse parallax + scroll zoom,
 * mobile touch drag-to-look + pinch-to-zoom, and Framer Motion eased transitions
 * for focusing on individual memory hearts or the birthday finale.
 */
export function CameraRig({
  selectedMemory,
  finalePhase,
  onZoomComplete,
}: CameraRigProps) {
  const { camera, gl } = useThree()
  const isFinaleActive = finalePhase !== 'idle'

  const pointerX = useMotionValue(0)
  const pointerY = useMotionValue(0)
  const zoomOffset = useMotionValue(0)

  const smoothPointerX = useSpring(pointerX, { stiffness: 65, damping: 22 })
  const smoothPointerY = useSpring(pointerY, { stiffness: 65, damping: 22 })
  const smoothZoom = useSpring(zoomOffset, { stiffness: 90, damping: 24 })

  const camX = useMotionValue(DEFAULT_CAMERA_POSITION[0])
  const camY = useMotionValue(DEFAULT_CAMERA_POSITION[1])
  const camZ = useMotionValue(DEFAULT_CAMERA_POSITION[2])

  const lookX = useMotionValue(DEFAULT_CAMERA_TARGET[0])
  const lookY = useMotionValue(DEFAULT_CAMERA_TARGET[1])
  const lookZ = useMotionValue(DEFAULT_CAMERA_TARGET[2])

  const parallaxWeight = useMotionValue(1)

  const modeRef = useRef<'free' | 'focused' | 'finale' | 'returning'>('free')
  const animationIdRef = useRef(0)
  const activeAnimationsRef = useRef<Array<{ stop: () => void }>>([])
  const lookAtVecRef = useRef(new THREE.Vector3(...DEFAULT_CAMERA_TARGET))
  const forwardVecRef = useRef(
    new THREE.Vector3(
      DEFAULT_CAMERA_POSITION[0] - DEFAULT_CAMERA_TARGET[0],
      DEFAULT_CAMERA_POSITION[1] - DEFAULT_CAMERA_TARGET[1],
      DEFAULT_CAMERA_POSITION[2] - DEFAULT_CAMERA_TARGET[2],
    ).normalize(),
  )

  // Touch interaction tracking refs (1-finger drag look + 2-finger pinch zoom)
  const lastTouchRef = useRef<{ x: number; y: number } | null>(null)
  const touchLookOffsetRef = useRef<{ x: number; y: number }>({ x: 0, y: 0 })
  const lastPinchDistRef = useRef<number | null>(null)

  const onZoomCompleteRef = useRef(onZoomComplete)
  useEffect(() => {
    onZoomCompleteRef.current = onZoomComplete
  }, [onZoomComplete])

  // Desktop mouse parallax + scroll zoom and mobile touch drag + pinch zoom
  useEffect(() => {
    const domElement = gl.domElement

    const handlePointerMove = (e: PointerEvent) => {
      if (e.pointerType === 'touch') return
      const nx = (e.clientX / window.innerWidth) * 2 - 1
      const ny = -((e.clientY / window.innerHeight) * 2 - 1)
      pointerX.set(nx)
      pointerY.set(ny)
    }

    const handleWheel = (e: WheelEvent) => {
      if (modeRef.current !== 'free') return
      const next = Math.max(
        MIN_ZOOM_OFFSET,
        Math.min(MAX_ZOOM_OFFSET, zoomOffset.get() + e.deltaY * 0.006),
      )
      zoomOffset.set(next)
    }

    const getPinchDistance = (touches: TouchList) => {
      const dx = touches[0].clientX - touches[1].clientX
      const dy = touches[0].clientY - touches[1].clientY
      return Math.hypot(dx, dy)
    }

    const handleTouchStart = (e: TouchEvent) => {
      if (e.touches.length === 1) {
        lastTouchRef.current = {
          x: e.touches[0].clientX,
          y: e.touches[0].clientY,
        }
        lastPinchDistRef.current = null
      } else if (e.touches.length === 2) {
        lastTouchRef.current = null
        lastPinchDistRef.current = getPinchDistance(e.touches)
      }
    }

    const handleTouchMove = (e: TouchEvent) => {
      if (modeRef.current !== 'free') return

      if (e.touches.length === 1 && lastTouchRef.current) {
        const dx = e.touches[0].clientX - lastTouchRef.current.x
        const dy = e.touches[0].clientY - lastTouchRef.current.y
        lastTouchRef.current = {
          x: e.touches[0].clientX,
          y: e.touches[0].clientY,
        }

        // Dragging right pans view gently; invert Y for natural look-around feel
        const nextX = Math.max(
          -1.25,
          Math.min(1.25, touchLookOffsetRef.current.x - (dx / window.innerWidth) * 3.2),
        )
        const nextY = Math.max(
          -1.15,
          Math.min(1.15, touchLookOffsetRef.current.y + (dy / window.innerHeight) * 2.8),
        )
        touchLookOffsetRef.current = { x: nextX, y: nextY }
        pointerX.set(nextX)
        pointerY.set(nextY)
      } else if (e.touches.length === 2) {
        e.preventDefault()
        const dist = getPinchDistance(e.touches)
        if (lastPinchDistRef.current !== null) {
          const deltaDist = dist - lastPinchDistRef.current
          // Spreading fingers apart zooms in (reduces offset)
          const next = Math.max(
            MIN_ZOOM_OFFSET,
            Math.min(MAX_ZOOM_OFFSET, zoomOffset.get() - deltaDist * 0.032),
          )
          zoomOffset.set(next)
        }
        lastPinchDistRef.current = dist
      }
    }

    const handleTouchEnd = (e: TouchEvent) => {
      if (e.touches.length === 1) {
        lastTouchRef.current = {
          x: e.touches[0].clientX,
          y: e.touches[0].clientY,
        }
        lastPinchDistRef.current = null
      } else if (e.touches.length === 0) {
        lastTouchRef.current = null
        lastPinchDistRef.current = null
      }
    }

    window.addEventListener('pointermove', handlePointerMove, { passive: true })
    window.addEventListener('wheel', handleWheel, { passive: true })
    domElement.addEventListener('touchstart', handleTouchStart, { passive: true })
    domElement.addEventListener('touchmove', handleTouchMove, { passive: false })
    domElement.addEventListener('touchend', handleTouchEnd, { passive: true })
    domElement.addEventListener('touchcancel', handleTouchEnd, { passive: true })

    return () => {
      window.removeEventListener('pointermove', handlePointerMove)
      window.removeEventListener('wheel', handleWheel)
      domElement.removeEventListener('touchstart', handleTouchStart)
      domElement.removeEventListener('touchmove', handleTouchMove)
      domElement.removeEventListener('touchend', handleTouchEnd)
      domElement.removeEventListener('touchcancel', handleTouchEnd)
    }
  }, [gl.domElement, pointerX, pointerY, zoomOffset])

  // Eased Framer Motion camera transitions for memory focus, finale, and reset
  useEffect(() => {
    for (const anim of activeAnimationsRef.current) {
      anim.stop()
    }
    activeAnimationsRef.current = []

    const currentAnimId = ++animationIdRef.current

    if (isFinaleActive) {
      modeRef.current = 'finale'
      zoomOffset.set(0)
      touchLookOffsetRef.current = { x: 0, y: 0 }
      playCameraWhoosh()

      const duration = 1.5
      const anims = [
        animate(camX, FINALE_CAMERA_POSITION[0], { duration, ease: CAMERA_EASE }),
        animate(camY, FINALE_CAMERA_POSITION[1], { duration, ease: CAMERA_EASE }),
        animate(camZ, FINALE_CAMERA_POSITION[2], { duration, ease: CAMERA_EASE }),
        animate(lookX, FINALE_CAMERA_TARGET[0], { duration, ease: CAMERA_EASE }),
        animate(lookY, FINALE_CAMERA_TARGET[1], { duration, ease: CAMERA_EASE }),
        animate(lookZ, FINALE_CAMERA_TARGET[2], { duration, ease: CAMERA_EASE }),
        animate(parallaxWeight, 0.22, { duration: 1.0, ease: CAMERA_EASE }),
      ]
      activeAnimationsRef.current = anims
      return
    }

    if (selectedMemory) {
      modeRef.current = 'focused'
      playCameraWhoosh()

      const heartPos = new THREE.Vector3(...selectedMemory.position)
      const defaultCam = new THREE.Vector3(...DEFAULT_CAMERA_POSITION)
      const towardCam = defaultCam.sub(heartPos).normalize()

      const targetCamPos = heartPos.clone().addScaledVector(towardCam, 2.35)
      targetCamPos.y = Math.max(0.75, targetCamPos.y + 0.12)

      const targetLookPos = new THREE.Vector3(
        heartPos.x,
        heartPos.y - 0.24,
        heartPos.z,
      )

      const duration = 1.15
      const anims = [
        animate(camX, targetCamPos.x, { duration, ease: CAMERA_EASE }),
        animate(camY, targetCamPos.y, { duration, ease: CAMERA_EASE }),
        animate(camZ, targetCamPos.z, { duration, ease: CAMERA_EASE }),
        animate(lookX, targetLookPos.x, { duration, ease: CAMERA_EASE }),
        animate(lookY, targetLookPos.y, { duration, ease: CAMERA_EASE }),
        animate(lookZ, targetLookPos.z, { duration, ease: CAMERA_EASE }),
        animate(parallaxWeight, 0.12, { duration: 0.7, ease: CAMERA_EASE }),
      ]
      activeAnimationsRef.current = anims

      Promise.all(anims.map((a) => a.finished)).then(() => {
        if (animationIdRef.current === currentAnimId) {
          onZoomCompleteRef.current()
        }
      })
    } else if (modeRef.current === 'focused' || modeRef.current === 'finale') {
      modeRef.current = 'returning'
      zoomOffset.set(0)
      touchLookOffsetRef.current = { x: 0, y: 0 }
      playCameraWhoosh()

      const duration = 1.05
      const anims = [
        animate(camX, DEFAULT_CAMERA_POSITION[0], { duration, ease: CAMERA_EASE }),
        animate(camY, DEFAULT_CAMERA_POSITION[1], { duration, ease: CAMERA_EASE }),
        animate(camZ, DEFAULT_CAMERA_POSITION[2], { duration, ease: CAMERA_EASE }),
        animate(lookX, DEFAULT_CAMERA_TARGET[0], { duration, ease: CAMERA_EASE }),
        animate(lookY, DEFAULT_CAMERA_TARGET[1], { duration, ease: CAMERA_EASE }),
        animate(lookZ, DEFAULT_CAMERA_TARGET[2], { duration, ease: CAMERA_EASE }),
        animate(parallaxWeight, 1, { duration, ease: CAMERA_EASE }),
      ]
      activeAnimationsRef.current = anims

      Promise.all(anims.map((a) => a.finished)).then(() => {
        if (animationIdRef.current === currentAnimId) {
          modeRef.current = 'free'
        }
      })
    }
  }, [
    isFinaleActive,
    selectedMemory,
    camX,
    camY,
    camZ,
    lookX,
    lookY,
    lookZ,
    parallaxWeight,
    zoomOffset,
  ])

  useFrame((state) => {
    const cam = state.camera
    if (cam instanceof THREE.PerspectiveCamera) {
      const aspect = state.size.width / Math.max(1, state.size.height)
      const targetFov = aspect < 0.75 ? 66 : aspect < 1.15 ? 56 : 50
      if (cam.fov !== targetFov) {
        cam.fov = targetFov
        cam.updateProjectionMatrix()
      }
    }

    const px = smoothPointerX.get()
    const py = smoothPointerY.get()
    const pw = parallaxWeight.get()

    if (modeRef.current === 'free') {
      const zOff = smoothZoom.get()
      const dir = forwardVecRef.current

      camX.set(DEFAULT_CAMERA_POSITION[0] + dir.x * zOff)
      camY.set(DEFAULT_CAMERA_POSITION[1] + dir.y * zOff)
      camZ.set(DEFAULT_CAMERA_POSITION[2] + dir.z * zOff)
      lookX.set(DEFAULT_CAMERA_TARGET[0])
      lookY.set(DEFAULT_CAMERA_TARGET[1])
      lookZ.set(DEFAULT_CAMERA_TARGET[2])
    }

    camera.position.set(
      camX.get() + px * 1.15 * pw,
      Math.max(0.55, camY.get() + py * 0.55 * pw),
      camZ.get(),
    )

    lookAtVecRef.current.set(
      lookX.get() + px * 0.45 * pw,
      lookY.get() + py * 0.22 * pw,
      lookZ.get(),
    )
    camera.lookAt(lookAtVecRef.current)
  })

  return null
}
