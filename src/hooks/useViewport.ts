import { useEffect, useState } from 'react'

export interface ViewportState {
  width: number
  height: number
  isMobile: boolean
}

const MOBILE_BREAKPOINT_PX = 768

function readViewport(): ViewportState {
  if (typeof window === 'undefined') {
    return { width: 1280, height: 720, isMobile: false }
  }
  const width = window.innerWidth
  const height = window.innerHeight
  return {
    width,
    height,
    isMobile: width < MOBILE_BREAKPOINT_PX,
  }
}

/**
 * Tracks viewport dimensions and mobile breakpoint responsively.
 */
export function useViewport(): ViewportState {
  const [viewport, setViewport] = useState<ViewportState>(readViewport)

  useEffect(() => {
    const handleResize = () => {
      setViewport(readViewport())
    }
    window.addEventListener('resize', handleResize, { passive: true })
    return () => window.removeEventListener('resize', handleResize)
  }, [])

  return viewport
}
