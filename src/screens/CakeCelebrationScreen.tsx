import { Canvas } from '@react-three/fiber'
import { AnimatePresence, motion } from 'framer-motion'
import { Suspense, useCallback, useEffect, useRef, useState } from 'react'
import {
  disposeCakeAudio,
  playBirthdayCelebrationSound,
  playCakeCutSound,
  playCandleBlowSound,
} from '../audio/cakeAudio'
import { audioManager } from '../audio/audioManager'
import { playHeartChime } from '../audio/soundManager'
import { SceneErrorBoundary } from '../components/SceneErrorBoundary'
import { useMicBlowDetector } from '../hooks/useMicBlowDetector'
import { useViewport } from '../hooks/useViewport'
import { CakeCelebrationScene, type CakePhase } from '../scenes'

interface CakeCelebrationScreenProps {
  onBackToCelebration: () => void
  onContinueNext: () => void
}

const WISH_SPARKLES = [
  { id: 1, style: { top: '-8px', left: '12%' }, size: 6, delay: 0, duration: 2.8 },
  { id: 2, style: { top: '20%', right: '-8px' }, size: 5, delay: 0.5, duration: 3.3 },
  { id: 3, style: { bottom: '-8px', left: '22%' }, size: 6, delay: 0.9, duration: 3.0 },
  { id: 4, style: { bottom: '18%', right: '14%' }, size: 5, delay: 0.3, duration: 3.5 },
]

/**
 * Interactive 21st Birthday Cake Celebration screen:
 * 1. Glowing candles with optional microphone blow detection + manual fallback.
 * 2. Sequential candle extinguishment & rising smoke.
 * 3. Animated birthday wish moment ("Make every wish count, Birthday Girl 💙").
 * 4. Interactive click-or-drag cake cutting, splitting halves & slice reveal.
 * 5. Replay & smooth transition to next experience.
 */
export function CakeCelebrationScreen({
  onBackToCelebration,
  onContinueNext,
}: CakeCelebrationScreenProps) {
  const { isMobile } = useViewport()
  const [phase, setPhase] = useState<CakePhase>('candles')
  const [runId, setRunId] = useState(1)

  const timersRef = useRef<number[]>([])
  const padDragStartYRef = useRef<number | null>(null)

  const clearTimers = useCallback(() => {
    for (const id of timersRef.current) {
      window.clearTimeout(id)
    }
    timersRef.current = []
  }, [])

  const triggerExtinguish = useCallback(() => {
    setPhase((prev) => {
      if (prev !== 'candles') return prev
      playCandleBlowSound()

      clearTimers()
      timersRef.current.push(
        window.setTimeout(() => {
          setPhase('wish')
          playBirthdayCelebrationSound()
        }, 1100),
      )
      timersRef.current.push(
        window.setTimeout(() => {
          setPhase('ready-to-cut')
        }, 3500),
      )

      return 'extinguishing'
    })
  }, [clearTimers])

  const { micStatus, breathLevel, startListening, resetMic } =
    useMicBlowDetector({
      onBlowDetected: triggerExtinguish,
    })

  useEffect(() => {
    audioManager.playSfx('cakeAppear')
    return () => {
      clearTimers()
      disposeCakeAudio()
    }
  }, [clearTimers])

  const handleCutComplete = useCallback(() => {
    setPhase((prev) => {
      if (prev !== 'ready-to-cut') return prev
      playCakeCutSound()
      clearTimers()
      timersRef.current.push(
        window.setTimeout(() => {
          playBirthdayCelebrationSound()
        }, 350),
      )
      return 'cut-complete'
    })
  }, [clearTimers])

  const handleReplay = () => {
    playHeartChime()
    clearTimers()
    resetMic()
    setPhase('candles')
    setRunId((r) => r + 1)
  }

  const micDeniedOrUnsupported =
    micStatus === 'denied' || micStatus === 'unsupported'

  return (
    <motion.div
      initial={{ opacity: 0 }}
      animate={{ opacity: 1 }}
      exit={{ opacity: 0 }}
      transition={{ duration: 0.85, ease: 'easeInOut' }}
      className="relative h-dvh w-screen overflow-hidden bg-gradient-to-b from-[#010514] via-[#051633] to-[#08244f]"
      aria-label="21st Birthday Cake Celebration"
    >
      <SceneErrorBoundary
        fallbackLabel="3D Birthday Cake Unavailable"
        onContinue={onContinueNext}
      >
        <Canvas
          className="h-full w-full touch-none"
          dpr={isMobile ? [1, 1.5] : [1, 2]}
          camera={{ position: [0, 2.35, 6.2], fov: 46, near: 0.1, far: 120 }}
          gl={{ antialias: true, alpha: true }}
        >
          <Suspense fallback={null}>
            <CakeCelebrationScene
              phase={phase}
              runId={runId}
              isMobile={isMobile}
              onCutComplete={handleCutComplete}
            />
          </Suspense>
        </Canvas>
      </SceneErrorBoundary>

      {/* Top-left back navigation */}
      <motion.button
        type="button"
        onClick={onBackToCelebration}
        initial={{ opacity: 0, y: -8 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.6 }}
        whileHover={{ scale: 1.04 }}
        whileTap={{ scale: 0.96 }}
        className="fixed top-4 left-4 z-30 cursor-pointer rounded-full border border-cyan-300/25 bg-slate-950/45 px-3.5 py-2 text-xs font-medium tracking-wide text-cyan-100/90 backdrop-blur-md transition-colors hover:border-cyan-200/50 hover:bg-cyan-500/20 focus:outline-none focus-visible:ring-2 focus-visible:ring-cyan-300/60 sm:top-5 sm:left-5 sm:text-sm"
      >
        ← Back to Balloons
      </motion.button>

      {/* Top/Bottom Interactive Phase UI */}
      <div className="pointer-events-none fixed inset-x-0 top-16 z-20 flex justify-center px-4 sm:top-10">
        <AnimatePresence mode="wait">
          {phase === 'candles' && (
            <motion.div
              key="candles-banner"
              initial={{ opacity: 0, y: -12 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -10 }}
              transition={{ duration: 0.55 }}
              className="max-w-lg rounded-2xl border border-cyan-200/25 bg-slate-950/45 px-6 py-3 text-center shadow-[0_12px_40px_rgba(14,165,233,0.25)] backdrop-blur-xl"
            >
              <h2 className="font-serif text-lg font-semibold tracking-wide text-sky-50 sm:text-2xl">
                Make a wish and blow your candles! 💙
              </h2>
            </motion.div>
          )}

          {phase === 'wish' && (
            <motion.div
              key="wish-banner"
              initial={{ opacity: 0, scale: 0.92, y: 10, filter: 'blur(8px)' }}
              animate={{ opacity: 1, scale: 1, y: 0, filter: 'blur(0px)' }}
              exit={{ opacity: 0, y: -12 }}
              transition={{ duration: 0.7, ease: [0.22, 1, 0.36, 1] }}
              className="relative max-w-lg rounded-3xl border border-cyan-200/35 bg-slate-950/50 px-7 py-4 text-center shadow-[0_0_60px_rgba(56,189,248,0.35)] backdrop-blur-xl"
            >
              {WISH_SPARKLES.map((s) => (
                <motion.span
                  key={s.id}
                  aria-hidden="true"
                  className="pointer-events-none absolute rounded-full bg-cyan-300 shadow-[0_0_12px_rgba(103,232,249,0.95)]"
                  style={{ ...s.style, width: `${s.size}px`, height: `${s.size}px` }}
                  animate={{ y: [0, -8, 0], opacity: [0.35, 0.95, 0.35] }}
                  transition={{
                    duration: s.duration,
                    delay: s.delay,
                    repeat: Infinity,
                    ease: 'easeInOut',
                  }}
                />
              ))}
              <h2 className="bg-gradient-to-r from-sky-100 via-cyan-200 to-blue-200 bg-clip-text font-serif text-xl font-semibold tracking-wide text-transparent sm:text-3xl">
                Your wish is sealed in the stars, Selax 💙
              </h2>
            </motion.div>
          )}

          {phase === 'ready-to-cut' && (
            <motion.div
              key="cut-ready-banner"
              initial={{ opacity: 0, scale: 0.94, y: 8 }}
              animate={{ opacity: 1, scale: 1, y: 0 }}
              exit={{ opacity: 0, y: -12 }}
              transition={{ duration: 0.6, ease: [0.22, 1, 0.36, 1] }}
              className="relative max-w-lg rounded-3xl border border-cyan-200/35 bg-slate-950/50 px-7 py-4 text-center shadow-[0_0_60px_rgba(56,189,248,0.35)] backdrop-blur-xl"
            >
              <h2 className="bg-gradient-to-r from-sky-100 via-cyan-200 to-blue-200 bg-clip-text font-serif text-xl font-semibold tracking-wide text-transparent sm:text-3xl">
                Time for the first slice, Selax! 💙
              </h2>
              <p className="mt-1 text-xs text-cyan-100/80 sm:text-sm">
                Swipe the silver knife down or tap below to cut your 21st cake.
              </p>
            </motion.div>
          )}

          {phase === 'cut-complete' && (
            <motion.div
              key="slice-banner"
              initial={{ opacity: 0, y: -12, scale: 0.95 }}
              animate={{ opacity: 1, y: 0, scale: 1 }}
              exit={{ opacity: 0 }}
              transition={{ duration: 0.6, ease: [0.22, 1, 0.36, 1] }}
              className="max-w-lg rounded-3xl border border-cyan-200/30 bg-slate-950/45 px-7 py-4 text-center shadow-[0_16px_55px_rgba(14,165,233,0.3)] backdrop-blur-xl"
            >
              <h2 className="font-serif text-xl font-semibold tracking-wide text-sky-50 sm:text-2xl">
                Cheers to 21 Years of You 💙
              </h2>
              <p className="mt-1 text-xs text-cyan-100/80 sm:text-sm">
                Here&apos;s your first slice — sweet wishes for everything ahead.
              </p>
            </motion.div>
          )}
        </AnimatePresence>
      </div>

      {/* Bottom Interactive Controls */}
      <div className="pointer-events-none fixed inset-x-0 bottom-5 z-30 flex flex-col items-center gap-3 px-4 sm:bottom-8">
        <AnimatePresence mode="wait">
          {phase === 'candles' && (
            <motion.div
              key="candle-controls"
              initial={{ opacity: 0, y: 16 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: 12 }}
              transition={{ duration: 0.5 }}
              className="pointer-events-auto flex w-full max-w-md flex-col items-center gap-2.5 rounded-3xl border border-cyan-200/25 bg-slate-950/50 p-4 text-center shadow-[0_16px_50px_rgba(14,165,233,0.25)] backdrop-blur-xl"
            >
              {micStatus === 'listening' && (
                <div className="w-full space-y-1.5">
                  <p className="text-xs font-medium tracking-wide text-cyan-200">
                    Listening — blow softly toward your microphone...
                  </p>
                  <div className="h-1.5 w-full overflow-hidden rounded-full bg-cyan-950/80">
                    <div
                      className="h-full rounded-full bg-gradient-to-r from-sky-400 to-cyan-300 transition-[width] duration-75"
                      style={{ width: `${Math.round(breathLevel * 100)}%` }}
                    />
                  </div>
                </div>
              )}

              {micDeniedOrUnsupported && (
                <p role="status" className="text-xs text-cyan-200/85">
                  Microphone access is unavailable or denied — use the button below to blow out your candles 💙
                </p>
              )}

              <div className="flex flex-wrap items-center justify-center gap-2.5">
                {micStatus !== 'listening' && !micDeniedOrUnsupported && (
                  <motion.button
                    type="button"
                    onClick={() => void startListening()}
                    disabled={micStatus === 'requesting'}
                    whileHover={{ scale: 1.03 }}
                    whileTap={{ scale: 0.97 }}
                    className="inline-flex cursor-pointer items-center gap-2 rounded-full border border-cyan-300/35 bg-cyan-500/15 px-4 py-2.5 text-xs font-medium tracking-wide text-cyan-100 transition-colors hover:border-cyan-200/60 hover:bg-cyan-400/25 focus:outline-none focus-visible:ring-2 focus-visible:ring-cyan-300/60 disabled:opacity-60 sm:text-sm"
                  >
                    <span aria-hidden="true">🎙️</span>
                    {micStatus === 'requesting'
                      ? 'Requesting Mic...'
                      : 'Use Microphone'}
                  </motion.button>
                )}

                <motion.button
                  type="button"
                  onClick={() => {
                    resetMic()
                    triggerExtinguish()
                  }}
                  whileHover={{ scale: 1.03 }}
                  whileTap={{ scale: 0.97 }}
                  className="inline-flex cursor-pointer items-center gap-2 rounded-full bg-gradient-to-r from-sky-400 via-cyan-300 to-blue-400 px-5 py-2.5 text-xs font-semibold tracking-wide text-slate-950 shadow-[0_8px_28px_rgba(56,189,248,0.4)] transition-shadow hover:shadow-[0_10px_36px_rgba(103,232,249,0.6)] focus:outline-none focus-visible:ring-2 focus-visible:ring-cyan-200/80 sm:text-sm"
                >
                  Blow the Candles 💙
                </motion.button>
              </div>
            </motion.div>
          )}

          {phase === 'ready-to-cut' && (
            <motion.div
              key="cut-controls"
              initial={{ opacity: 0, y: 16 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: 12 }}
              transition={{ duration: 0.5 }}
              className="pointer-events-auto flex flex-col items-center gap-2"
            >
              <motion.button
                type="button"
                onClick={handleCutComplete}
                onPointerDown={(e) => {
                  padDragStartYRef.current = e.clientY
                }}
                onPointerMove={(e) => {
                  if (padDragStartYRef.current !== null) {
                    if (e.clientY - padDragStartYRef.current > 24) {
                      padDragStartYRef.current = null
                      handleCutComplete()
                    }
                  }
                }}
                onPointerUp={() => {
                  padDragStartYRef.current = null
                }}
                whileHover={{ scale: 1.04 }}
                whileTap={{ scale: 0.96 }}
                className="inline-flex cursor-pointer items-center gap-2 rounded-full bg-gradient-to-r from-sky-400 via-cyan-300 to-blue-400 px-6 py-3 text-xs font-semibold tracking-wide text-slate-950 shadow-[0_10px_32px_rgba(56,189,248,0.45)] transition-shadow hover:shadow-[0_12px_40px_rgba(103,232,249,0.65)] focus:outline-none focus-visible:ring-2 focus-visible:ring-cyan-200/80 sm:text-sm"
              >
                <span aria-hidden="true">🎂</span>
                Click or Drag Down to Cut the Cake
              </motion.button>
              <p className="text-[11px] tracking-wide text-cyan-100/75 sm:text-xs">
                You can also click or swipe directly on the 3D knife
              </p>
            </motion.div>
          )}

          {phase === 'cut-complete' && (
            <motion.div
              key="after-cut-controls"
              initial={{ opacity: 0, y: 16 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: 12 }}
              transition={{ delay: 0.45, duration: 0.55 }}
              className="pointer-events-auto flex flex-wrap items-center justify-center gap-3"
            >
              <motion.button
                type="button"
                onClick={handleReplay}
                whileHover={{ scale: 1.04 }}
                whileTap={{ scale: 0.96 }}
                className="inline-flex cursor-pointer items-center gap-2 rounded-full border border-cyan-300/35 bg-slate-950/50 px-5 py-2.5 text-xs font-medium tracking-wide text-cyan-100 shadow-[0_8px_28px_rgba(14,165,233,0.22)] backdrop-blur-xl transition-colors hover:border-cyan-200/60 hover:bg-cyan-500/20 focus:outline-none focus-visible:ring-2 focus-visible:ring-cyan-300/60 sm:text-sm"
              >
                <span aria-hidden="true">↺</span>
                Replay Cake Celebration
              </motion.button>

              <motion.button
                type="button"
                onClick={onContinueNext}
                whileHover={{ scale: 1.04 }}
                whileTap={{ scale: 0.96 }}
                className="inline-flex cursor-pointer items-center gap-2 rounded-full bg-gradient-to-r from-sky-400 via-cyan-300 to-blue-400 px-6 py-2.5 text-xs font-semibold tracking-wide text-slate-950 shadow-[0_10px_30px_rgba(56,189,248,0.4)] transition-shadow hover:shadow-[0_12px_38px_rgba(103,232,249,0.6)] focus:outline-none focus-visible:ring-2 focus-visible:ring-cyan-200/80 sm:text-sm"
              >
                Continue Experience
                <span aria-hidden="true">→</span>
              </motion.button>
            </motion.div>
          )}
        </AnimatePresence>
      </div>
    </motion.div>
  )
}
