import { useFrame, useThree } from '@react-three/fiber'
import { animate, useMotionValue, useSpring } from 'framer-motion'
import { useEffect, useRef } from 'react'
import * as THREE from 'three'
import type { OdysseyMemory } from '../data/memories'
import {
  ODYSSEY_CAMERA_POSITION,
  ODYSSEY_CAMERA_TARGET,
} from './cameraConfig'
import type { OdysseyFinalePhase } from './odysseyFinaleTypes'

const FINALE_CAMERA_POSITION: [number, number, number] = [0, 2.75, 11.5]
const FINALE_CAMERA_TARGET: [number, number, number] = [0, 2.35, 0]

const MIN_ZOOM_OFFSET = -4.6
const MAX_ZOOM_OFFSET = 6.5
const CAMERA_EASE: [number, number, number, number] = [0.22, 1, 0.36, 1]

interface OdysseyCameraRigProps {
  selectedMemory: OdysseyMemory | null
  finalePhase: OdysseyFinalePhase
  onZoomComplete: () => void
}

/**
 * Smooth camera rig supporting mouse movement parallax, scroll zoom,
 * touch drag-to-look + pinch-to-zoom, responsive mobile/desktop FOV,
 * eased Framer Motion focus toward memory hearts, and Grand Finale framing.
 */
export function OdysseyCameraRig({
  selectedMemory,
  finalePhase,
  onZoomComplete,
}: OdysseyCameraRigProps) {
  const { gl } = useThree()
  const isFinaleActive = finalePhase !== 'idle'

  const pointerX = useMotionValue(0)
  const pointerY = useMotionValue(0)
  const zoomOffset = useMotionValue(0)

  const smoothPointerX = useSpring(pointerX, { stiffness: 60, damping: 22 })
  const smoothPointerY = useSpring(pointerY, { stiffness: 60, damping: 22 })
  const smoothZoom = useSpring(zoomOffset, { stiffness: 85, damping: 24 })

  const camX = useMotionValue(ODYSSEY_CAMERA_POSITION[0])
  const camY = useMotionValue(ODYSSEY_CAMERA_POSITION[1])
  const camZ = useMotionValue(ODYSSEY_CAMERA_POSITION[2])

  const lookX = useMotionValue(ODYSSEY_CAMERA_TARGET[0])
  const lookY = useMotionValue(ODYSSEY_CAMERA_TARGET[1])
  const lookZ = useMotionValue(ODYSSEY_CAMERA_TARGET[2])

  const parallaxWeight = useMotionValue(1)

  const modeRef = useRef<'free' | 'focused' | 'finale' | 'returning'>('free')
  const animationIdRef = useRef(0)
  const activeAnimationsRef = useRef<Array<{ stop: () => void }>>([])
  const lookAtVecRef = useRef(new THREE.Vector3(...ODYSSEY_CAMERA_TARGET))
  const forwardVecRef = useRef(
    new THREE.Vector3(
      ODYSSEY_CAMERA_POSITION[0] - ODYSSEY_CAMERA_TARGET[0],
      ODYSSEY_CAMERA_POSITION[1] - ODYSSEY_CAMERA_TARGET[1],
      ODYSSEY_CAMERA_POSITION[2] - ODYSSEY_CAMERA_TARGET[2],
    ).normalize(),
  )

  const lastTouchRef = useRef<{ x: number; y: number } | null>(null)
  const touchLookRef = useRef<{ x: number; y: number }>({ x: 0, y: 0 })
  const lastPinchDistRef = useRef<number | null>(null)

  const onZoomCompleteRef = useRef(onZoomComplete)
  useEffect(() => {
    onZoomCompleteRef.current = onZoomComplete
  }, [onZoomComplete])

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
        Math.min(MAX_ZOOM_OFFSET, zoomOffset.get() + e.deltaY * 0.0055),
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

        const nextX = Math.max(
          -1.25,
          Math.min(1.25, touchLookRef.current.x - (dx / window.innerWidth) * 3.0),
        )
        const nextY = Math.max(
          -1.1,
          Math.min(1.1, touchLookRef.current.y + (dy / window.innerHeight) * 2.6),
        )
        touchLookRef.current = { x: nextX, y: nextY }
        pointerX.set(nextX)
        pointerY.set(nextY)
      } else if (e.touches.length === 2) {
        e.preventDefault()
        const dist = getPinchDistance(e.touches)
        if (lastPinchDistRef.current !== null) {
          const deltaDist = dist - lastPinchDistRef.current
          const next = Math.max(
            MIN_ZOOM_OFFSET,
            Math.min(MAX_ZOOM_OFFSET, zoomOffset.get() - deltaDist * 0.03),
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

  useEffect(() => {
    for (const anim of activeAnimationsRef.current) {
      anim.stop()
    }
    activeAnimationsRef.current = []

    const currentAnimId = ++animationIdRef.current

    if (isFinaleActive) {
      modeRef.current = 'finale'
      zoomOffset.set(0)
      touchLookRef.current = { x: 0, y: 0 }

      const duration = 1.6
      const anims = [
        animate(camX, FINALE_CAMERA_POSITION[0], { duration, ease: CAMERA_EASE }),
        animate(camY, FINALE_CAMERA_POSITION[1], { duration, ease: CAMERA_EASE }),
        animate(camZ, FINALE_CAMERA_POSITION[2], { duration, ease: CAMERA_EASE }),
        animate(lookX, FINALE_CAMERA_TARGET[0], { duration, ease: CAMERA_EASE }),
        animate(lookY, FINALE_CAMERA_TARGET[1], { duration, ease: CAMERA_EASE }),
        animate(lookZ, FINALE_CAMERA_TARGET[2], { duration, ease: CAMERA_EASE }),
        animate(parallaxWeight, 0.2, { duration: 1.0, ease: CAMERA_EASE }),
      ]
      activeAnimationsRef.current = anims
      return
    }

    if (selectedMemory) {
      modeRef.current = 'focused'

      const heartPos = new THREE.Vector3(...selectedMemory.position)
      const defaultCam = new THREE.Vector3(...ODYSSEY_CAMERA_POSITION)
      const towardCam = defaultCam.sub(heartPos).normalize()

      const targetCamPos = heartPos.clone().addScaledVector(towardCam, 2.45)
      targetCamPos.y = Math.max(0.85, targetCamPos.y + 0.14)

      const targetLookPos = new THREE.Vector3(
        heartPos.x,
        heartPos.y - 0.32,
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
        animate(parallaxWeight, 0.1, { duration: 0.7, ease: CAMERA_EASE }),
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
      touchLookRef.current = { x: 0, y: 0 }

      const duration = 1.05
      const anims = [
        animate(camX, ODYSSEY_CAMERA_POSITION[0], { duration, ease: CAMERA_EASE }),
        animate(camY, ODYSSEY_CAMERA_POSITION[1], { duration, ease: CAMERA_EASE }),
        animate(camZ, ODYSSEY_CAMERA_POSITION[2], { duration, ease: CAMERA_EASE }),
        animate(lookX, ODYSSEY_CAMERA_TARGET[0], { duration, ease: CAMERA_EASE }),
        animate(lookY, ODYSSEY_CAMERA_TARGET[1], { duration, ease: CAMERA_EASE }),
        animate(lookZ, ODYSSEY_CAMERA_TARGET[2], { duration, ease: CAMERA_EASE }),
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

      camX.set(ODYSSEY_CAMERA_POSITION[0] + dir.x * zOff)
      camY.set(ODYSSEY_CAMERA_POSITION[1] + dir.y * zOff)
      camZ.set(ODYSSEY_CAMERA_POSITION[2] + dir.z * zOff)
      lookX.set(ODYSSEY_CAMERA_TARGET[0])
      lookY.set(ODYSSEY_CAMERA_TARGET[1])
      lookZ.set(ODYSSEY_CAMERA_TARGET[2])
    }

    cam.position.set(
      camX.get() + px * 1.25 * pw,
      Math.max(0.65, camY.get() + py * 0.58 * pw),
      camZ.get(),
    )

    lookAtVecRef.current.set(
      lookX.get() + px * 0.55 * pw,
      lookY.get() + py * 0.28 * pw,
      lookZ.get(),
    )
    cam.lookAt(lookAtVecRef.current)
  })

  return null
}
