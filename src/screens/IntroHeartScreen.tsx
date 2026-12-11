import { AnimatePresence, motion } from 'framer-motion'
import { useEffect, useRef, useState } from 'react'
import { audioManager } from '../audio/audioManager'
import { EXPERIENCE_CONFIG } from '../config/experience'

interface IntroHeartScreenProps {
  onComplete: () => void
}

interface ButterflyFlight {
  id: number
  endX: number
  endY: number
  midX: number
  midY: number
  rotate: number
  scale: number
  delay: number
  duration: number
  flapDuration: number
  color: string
  glow: string
}

interface BurstSpark {
  id: number
  x: number
  y: number
  size: number
  delay: number
  color: string
}

const BUTTERFLY_FLIGHTS: ButterflyFlight[] = [
  { id: 1, midX: -90, midY: -70, endX: -260, endY: -240, rotate: -28, scale: 1.05, delay: 0.04, duration: 1.55, flapDuration: 0.22, color: '#7dd3fc', glow: 'rgba(125,211,252,0.9)' },
  { id: 2, midX: 105, midY: -85, endX: 280, endY: -250, rotate: 30, scale: 1.1, delay: 0.06, duration: 1.6, flapDuration: 0.2, color: '#38bdf8', glow: 'rgba(56,189,248,0.9)' },
  { id: 3, midX: -140, midY: -20, endX: -320, endY: -120, rotate: -48, scale: 0.85, delay: 0.1, duration: 1.5, flapDuration: 0.24, color: '#bae6fd', glow: 'rgba(186,230,253,0.9)' },
  { id: 4, midX: 135, midY: -15, endX: 310, endY: -135, rotate: 44, scale: 0.9, delay: 0.08, duration: 1.55, flapDuration: 0.21, color: '#67e8f9', glow: 'rgba(103,232,249,0.9)' },
  { id: 5, midX: -35, midY: -115, endX: -110, endY: -310, rotate: -14, scale: 1.15, delay: 0.05, duration: 1.65, flapDuration: 0.19, color: '#e0f2fe', glow: 'rgba(224,242,254,0.95)' },
  { id: 6, midX: 40, midY: -120, endX: 120, endY: -320, rotate: 16, scale: 1.0, delay: 0.09, duration: 1.65, flapDuration: 0.23, color: '#60a5fa', glow: 'rgba(96,165,250,0.9)' },
  { id: 7, midX: -120, midY: 45, endX: -280, endY: -40, rotate: -62, scale: 0.8, delay: 0.14, duration: 1.45, flapDuration: 0.25, color: '#38bdf8', glow: 'rgba(56,189,248,0.85)' },
  { id: 8, midX: 125, midY: 50, endX: 295, endY: -35, rotate: 58, scale: 0.82, delay: 0.12, duration: 1.48, flapDuration: 0.22, color: '#93c5fd', glow: 'rgba(147,197,253,0.85)' },
  { id: 9, midX: -60, midY: -50, endX: -185, endY: -280, rotate: -22, scale: 0.92, delay: 0.16, duration: 1.55, flapDuration: 0.21, color: '#a5f3fc', glow: 'rgba(165,243,252,0.9)' },
  { id: 10, midX: 65, midY: -55, endX: 195, endY: -275, rotate: 24, scale: 0.95, delay: 0.15, duration: 1.58, flapDuration: 0.2, color: '#7dd3fc', glow: 'rgba(125,211,252,0.9)' },
  { id: 11, midX: -15, midY: -80, endX: -20, endY: -340, rotate: -6, scale: 1.08, delay: 0.18, duration: 1.6, flapDuration: 0.2, color: '#67e8f9', glow: 'rgba(103,232,249,0.95)' },
  { id: 12, midX: 80, midY: 20, endX: 230, endY: -185, rotate: 38, scale: 0.78, delay: 0.2, duration: 1.5, flapDuration: 0.24, color: '#bae6fd', glow: 'rgba(186,230,253,0.9)' },
]

const BURST_SPARKS: BurstSpark[] = Array.from({ length: 20 }, (_, i) => {
  const angle = (i / 20) * Math.PI * 2
  const dist = 95 + (i % 4) * 38
  return {
    id: i,
    x: Math.cos(angle) * dist,
    y: Math.sin(angle) * dist,
    size: 5 + (i % 3) * 3,
    delay: (i % 3) * 0.04,
    color: i % 2 === 0 ? '#7dd3fc' : '#e0f2fe',
  }
})

function GlowingButterflySvg({ color, glow }: { color: string; glow: string }) {
  return (
    <svg
      viewBox="0 0 64 52"
      className="h-8 w-8 sm:h-10 sm:w-10"
      style={{ filter: `drop-shadow(0 0 10px ${glow})` }}
      aria-hidden="true"
    >
      {/* Left Wing */}
      <path
        d="M31 27 C23 8, 4 6, 6 22 C7 31, 18 33, 28 30 C18 35, 11 45, 21 47 C27 48, 30 39, 31 32 Z"
        fill={color}
        fillOpacity="0.9"
      />
      {/* Right Wing */}
      <path
        d="M33 27 C41 8, 60 6, 58 22 C57 31, 46 33, 36 30 C46 35, 53 45, 43 47 C37 48, 34 39, 33 32 Z"
        fill={color}
        fillOpacity="0.9"
      />
      {/* Delicate body */}
      <ellipse cx="32" cy="29" rx="1.8" ry="10" fill="#e0f2fe" />
    </svg>
  )
}

/**
 * Opening screen for SELAX: The Blue Heart Odyssey.
 * Displays the clickable SELAX blue heart; on click, the heart bursts,
 * glowing blue butterflies fly outward across the alpine sky, and then the login page opens.
 */
export function IntroHeartScreen({ onComplete }: IntroHeartScreenProps) {
  const [hasBurst, setHasBurst] = useState(false)
  const timerRef = useRef<number | null>(null)

  useEffect(() => {
    return () => {
      if (timerRef.current !== null) {
        window.clearTimeout(timerRef.current)
      }
    }
  }, [])

  const handleHeartClick = () => {
    if (hasBurst) return
    setHasBurst(true)

    audioManager.playSfx('heartSelect')

    timerRef.current = window.setTimeout(() => {
      onComplete()
    }, 1700)
  }

  return (
    <motion.div
      key="intro-heart-screen"
      initial={{ opacity: 0 }}
      animate={{ opacity: 1 }}
      exit={{ opacity: 0 }}
      transition={{ duration: 0.65, ease: 'easeInOut' }}
      className="relative z-20 flex min-h-dvh w-screen flex-col items-center justify-center overflow-hidden px-6 text-center select-none"
      aria-label={`${EXPERIENCE_CONFIG.displayName} Opening Heart`}
    >
      <div className="relative flex flex-col items-center justify-center">
        {/* Expanding burst shockwave & radial sparks */}
        {hasBurst && (
          <>
            <motion.div
              aria-hidden="true"
              className="pointer-events-none absolute h-28 w-28 rounded-full border-2 border-cyan-200/80 shadow-[0_0_40px_rgba(103,232,249,0.9)]"
              initial={{ scale: 0.5, opacity: 0.95 }}
              animate={{ scale: 3.8, opacity: 0 }}
              transition={{ duration: 0.95, ease: [0.22, 1, 0.36, 1] }}
            />
            <motion.div
              aria-hidden="true"
              className="pointer-events-none absolute h-36 w-36 rounded-full bg-cyan-300/40 blur-2xl"
              initial={{ scale: 0.7, opacity: 0.9 }}
              animate={{ scale: 3.2, opacity: 0 }}
              transition={{ duration: 0.9, ease: 'easeOut' }}
            />

            {BURST_SPARKS.map((spark) => (
              <motion.span
                key={spark.id}
                aria-hidden="true"
                className="pointer-events-none absolute rounded-full"
                style={{
                  width: `${spark.size}px`,
                  height: `${spark.size}px`,
                  backgroundColor: spark.color,
                  boxShadow: `0 0 12px ${spark.color}`,
                }}
                initial={{ x: 0, y: 0, scale: 0.6, opacity: 1 }}
                animate={{
                  x: spark.x,
                  y: spark.y,
                  scale: [0.6, 1.3, 0],
                  opacity: [1, 0.9, 0],
                }}
                transition={{
                  duration: 0.95,
                  delay: spark.delay,
                  ease: [0.22, 1, 0.36, 1],
                }}
              />
            ))}

            {/* Glowing blue butterflies flying out from the burst */}
            {BUTTERFLY_FLIGHTS.map((b) => (
              <motion.div
                key={b.id}
                aria-hidden="true"
                className="pointer-events-none absolute z-30"
                initial={{ x: 0, y: 0, scale: 0.2, opacity: 0, rotate: 0 }}
                animate={{
                  x: [0, b.midX, b.endX],
                  y: [0, b.midY, b.endY],
                  scale: [0.2, b.scale * 1.1, b.scale * 0.85],
                  opacity: [0, 1, 1, 0],
                  rotate: [0, b.rotate * 0.6, b.rotate],
                }}
                transition={{
                  duration: b.duration,
                  delay: b.delay,
                  times: [0, 0.35, 0.78, 1],
                  ease: [0.22, 1, 0.36, 1],
                }}
              >
                <motion.div
                  animate={{ scaleX: [1, 0.25, 1] }}
                  transition={{
                    duration: b.flapDuration,
                    repeat: Infinity,
                    ease: 'easeInOut',
                  }}
                >
                  <GlowingButterflySvg color={b.color} glow={b.glow} />
                </motion.div>
              </motion.div>
            ))}
          </>
        )}

        {/* Clickable SELAX Blue Heart */}
        <AnimatePresence>
          {!hasBurst && (
            <motion.button
              key="selax-intro-heart-btn"
              type="button"
              onClick={handleHeartClick}
              whileHover={{ scale: 1.08 }}
              whileTap={{ scale: 0.94 }}
              exit={{
                scale: [1, 1.45, 0.15],
                opacity: [1, 1, 0],
                filter: 'blur(6px)',
              }}
              transition={{ duration: 0.42, ease: [0.22, 1, 0.36, 1] }}
              aria-label={`Click the ${EXPERIENCE_CONFIG.displayName} blue heart to begin`}
              className="group relative flex cursor-pointer flex-col items-center justify-center rounded-full p-6 focus:outline-none focus-visible:ring-2 focus-visible:ring-cyan-300/70"
            >
              {/* Soft northern-lights halo */}
              <motion.span
                aria-hidden="true"
                className="absolute h-32 w-32 rounded-full bg-cyan-400/25 blur-2xl transition-colors duration-300 group-hover:bg-cyan-300/40 sm:h-40 sm:w-40"
                animate={{
                  scale: [0.92, 1.32, 0.92],
                  opacity: [0.35, 0.72, 0.35],
                }}
                transition={{
                  duration: 2.4,
                  repeat: Infinity,
                  ease: 'easeInOut',
                }}
              />

              <motion.span
                className="relative text-6xl drop-shadow-[0_0_28px_rgba(56,189,248,0.75)] sm:text-7xl"
                animate={{
                  scale: [1, 1.14, 1],
                }}
                transition={{
                  duration: 1.8,
                  repeat: Infinity,
                  ease: 'easeInOut',
                }}
              >
                💙
              </motion.span>

              <span className="relative mt-5 font-serif text-lg font-semibold tracking-[0.34em] text-sky-50 uppercase drop-shadow-[0_0_14px_rgba(56,189,248,0.55)] sm:text-xl">
                {EXPERIENCE_CONFIG.displayName}
              </span>

              <motion.span
                initial={{ opacity: 0.65 }}
                animate={{ opacity: [0.55, 0.95, 0.55] }}
                transition={{ duration: 2.2, repeat: Infinity, ease: 'easeInOut' }}
                className="relative mt-2.5 text-xs tracking-wider text-cyan-200/80 sm:text-sm"
              >
                Tap the heart to begin
              </motion.span>
            </motion.button>
          )}
        </AnimatePresence>
      </div>
    </motion.div>
  )
}
