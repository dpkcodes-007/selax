import { Canvas } from '@react-three/fiber'
import { AnimatePresence, motion } from 'framer-motion'
import { Suspense, useCallback, useEffect, useState } from 'react'
import { audioManager } from '../audio/audioManager'
import { playHeartChime } from '../audio/soundManager'
import { SceneErrorBoundary } from '../components/SceneErrorBoundary'
import { useViewport } from '../hooks/useViewport'
import { BalloonBlastScene, ODYSSEY_CAMERA_POSITION } from '../scenes'

const APPRECIATION_PHRASES = [
  'Extraordinary Person',
  'Forever Favourite',
  'The Bestest',
  'Future CMA',
  'Future CPA',
  'Dazzling',
  'Adorable One',
] as const

const PHRASE_DURATION_MS = 2100

interface BlueBalloonBlastScreenProps {
  onBackToOdyssey: () => void
  onContinueNext: () => void
}

/**
 * Slide 3: Blue Balloon Blast and Appreciation Words.
 * Maintains the Switzerland at night visual identity while gathering and blasting
 * multi-shaded blue balloons, revealing 7 appreciation phrases one by one,
 * and offering replay & smooth transition controls.
 */
export function BlueBalloonBlastScreen({
  onBackToOdyssey,
  onContinueNext,
}: BlueBalloonBlastScreenProps) {
  const { isMobile } = useViewport()
  const [runId, setRunId] = useState(1)
  const [blastStarted, setBlastStarted] = useState(false)
  const [phraseIndex, setPhraseIndex] = useState<number>(-1)
  const [showActions, setShowActions] = useState(false)

  const handleBlastStart = useCallback(() => {
    setBlastStarted(true)
    setPhraseIndex(0)
    audioManager.playSfx('balloonBlast')
  }, [])

  // Sequentially step through phrases 0..6 one by one after the blast
  useEffect(() => {
    if (!blastStarted) return

    const timers: number[] = []
    for (let i = 1; i < APPRECIATION_PHRASES.length; i++) {
      timers.push(
        window.setTimeout(() => {
          setPhraseIndex(i)
          audioManager.playSfx('phraseReveal')
        }, i * PHRASE_DURATION_MS),
      )
    }

    // Reveal Replay / Continue controls gracefully after "Adorable One" settles
    timers.push(
      window.setTimeout(() => {
        setShowActions(true)
      }, (APPRECIATION_PHRASES.length - 1) * PHRASE_DURATION_MS + 1800),
    )

    return () => {
      for (const id of timers) {
        window.clearTimeout(id)
      }
    }
  }, [blastStarted, runId])

  const handleReplay = () => {
    playHeartChime()
    setBlastStarted(false)
    setPhraseIndex(-1)
    setShowActions(false)
    setRunId((r) => r + 1)
  }

  const currentPhrase =
    phraseIndex >= 0 && phraseIndex < APPRECIATION_PHRASES.length
      ? APPRECIATION_PHRASES[phraseIndex]
      : null
  const isFinalPhrase = phraseIndex === APPRECIATION_PHRASES.length - 1

  return (
    <motion.div
      initial={{ opacity: 0 }}
      animate={{ opacity: 1 }}
      exit={{ opacity: 0 }}
      transition={{ duration: 0.85, ease: 'easeInOut' }}
      className="relative h-dvh w-screen overflow-hidden bg-gradient-to-b from-[#010514] via-[#04132e] to-[#082552]"
      aria-label="Blue Balloon Blast Celebration"
    >
      <SceneErrorBoundary
        fallbackLabel="3D Balloon Celebration Unavailable"
        onContinue={onContinueNext}
      >
        <Canvas
          className="h-full w-full"
          dpr={isMobile ? [1, 1.5] : [1, 2]}
          camera={{
            position: [
              ODYSSEY_CAMERA_POSITION[0],
              ODYSSEY_CAMERA_POSITION[1],
              ODYSSEY_CAMERA_POSITION[2] + 0.6,
            ],
            fov: 50,
            near: 0.1,
            far: 120,
          }}
          gl={{ antialias: true, alpha: true }}
        >
          <Suspense fallback={null}>
            <BalloonBlastScene
              runId={runId}
              isMobile={isMobile}
              onBlastStart={handleBlastStart}
            />
          </Suspense>
        </Canvas>
      </SceneErrorBoundary>

      {/* Subtle back navigation to memory hearts */}
      <motion.button
        type="button"
        onClick={onBackToOdyssey}
        initial={{ opacity: 0, y: -8 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.6 }}
        whileHover={{ scale: 1.04 }}
        whileTap={{ scale: 0.96 }}
        className="fixed top-4 left-4 z-30 cursor-pointer rounded-full border border-cyan-300/25 bg-slate-950/40 px-3.5 py-2 text-xs font-medium tracking-wide text-cyan-100/90 backdrop-blur-md transition-colors hover:border-cyan-200/50 hover:bg-cyan-500/20 focus:outline-none focus-visible:ring-2 focus-visible:ring-cyan-300/60 sm:top-5 sm:left-5 sm:text-sm"
      >
        ← Back to Blue Heart
      </motion.button>

      {/* Appreciation Phrases Overlay (revealed one by one) */}
      <div className="pointer-events-none fixed inset-0 z-20 flex flex-col items-center justify-center px-5 text-center">
        <AnimatePresence mode="wait">
          {currentPhrase && !isFinalPhrase && (
            <motion.div
              key={`${runId}-phrase-${phraseIndex}`}
              initial={{ opacity: 0, y: 22, scale: 0.92, filter: 'blur(10px)' }}
              animate={{ opacity: 1, y: 0, scale: 1, filter: 'blur(0px)' }}
              exit={{ opacity: 0, y: -18, scale: 1.04, filter: 'blur(8px)' }}
              transition={{ duration: 0.55, ease: [0.22, 1, 0.36, 1] }}
              className="max-w-xl rounded-3xl border border-cyan-200/20 bg-slate-950/30 px-7 py-5 shadow-[0_0_50px_rgba(56,189,248,0.22)] backdrop-blur-md sm:px-10 sm:py-6"
            >
              <h2 className="font-serif text-3xl font-semibold tracking-wide text-sky-50 drop-shadow-[0_0_24px_rgba(56,189,248,0.7)] sm:text-5xl">
                {currentPhrase}
              </h2>
            </motion.div>
          )}

          {currentPhrase && isFinalPhrase && (
            <motion.div
              key={`${runId}-phrase-final`}
              initial={{ opacity: 0, y: 28, scale: 0.88, filter: 'blur(12px)' }}
              animate={{ opacity: 1, y: 0, scale: 1, filter: 'blur(0px)' }}
              exit={{ opacity: 0, scale: 0.96, filter: 'blur(8px)' }}
              transition={{ duration: 0.8, ease: [0.22, 1, 0.36, 1] }}
              className="relative max-w-2xl rounded-3xl border border-cyan-200/35 bg-slate-950/40 px-8 py-7 shadow-[0_0_80px_rgba(56,189,248,0.4)] backdrop-blur-xl sm:px-12 sm:py-9"
            >
              {/* Luminous ambient halo behind final phrase */}
              <motion.div
                aria-hidden="true"
                className="pointer-events-none absolute inset-0 -z-10 rounded-3xl bg-cyan-400/20 blur-2xl"
                animate={{ opacity: [0.45, 0.85, 0.45], scale: [0.98, 1.04, 0.98] }}
                transition={{ duration: 2.8, repeat: Infinity, ease: 'easeInOut' }}
              />

              <motion.span
                aria-hidden="true"
                className="mb-3 inline-block text-3xl drop-shadow-[0_0_20px_rgba(56,189,248,0.85)] sm:text-4xl"
                animate={{ scale: [1, 1.16, 1] }}
                transition={{ duration: 1.9, repeat: Infinity, ease: 'easeInOut' }}
              >
                💙
              </motion.span>

              <h2 className="bg-gradient-to-r from-sky-100 via-cyan-200 to-blue-200 bg-clip-text font-serif text-4xl font-bold tracking-wide text-transparent drop-shadow-[0_0_30px_rgba(103,232,249,0.75)] sm:text-6xl">
                {currentPhrase}
              </h2>
            </motion.div>
          )}
        </AnimatePresence>
      </div>

      {/* Replay & smooth transition to next birthday experience */}
      <AnimatePresence>
        {showActions && (
          <motion.div
            key="celebration-actions"
            initial={{ opacity: 0, y: 18 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: 14 }}
            transition={{ duration: 0.65, ease: [0.22, 1, 0.36, 1] }}
            className="fixed inset-x-0 bottom-6 z-30 flex flex-wrap items-center justify-center gap-3 px-4 sm:bottom-10 sm:gap-4"
          >
            <motion.button
              type="button"
              onClick={handleReplay}
              whileHover={{ scale: 1.04 }}
              whileTap={{ scale: 0.96 }}
              className="inline-flex cursor-pointer items-center gap-2 rounded-full border border-cyan-300/35 bg-slate-950/50 px-5 py-2.5 text-xs font-medium tracking-wide text-cyan-100 shadow-[0_8px_28px_rgba(14,165,233,0.22)] backdrop-blur-xl transition-colors hover:border-cyan-200/60 hover:bg-cyan-500/20 focus:outline-none focus-visible:ring-2 focus-visible:ring-cyan-300/60 sm:text-sm"
            >
              <span aria-hidden="true">↺</span>
              Replay Celebration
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
    </motion.div>
  )
}
