import { Canvas } from '@react-three/fiber'
import { AnimatePresence, animate, motion, useMotionValue } from 'framer-motion'
import { Suspense, useCallback, useEffect, useRef, useState } from 'react'
import {
  disposeMemoryAudio,
  playMemorySelectChime,
} from '../audio/memoryAudio'
import { audioManager } from '../audio/audioManager'
import { playFinaleSwell, playHeartChime } from '../audio/soundManager'
import { FinaleOverlay } from '../components/FinaleOverlay'
import { LoadingScreen } from '../components/LoadingScreen'
import { OdysseyMemoryCard } from '../components/OdysseyMemoryCard'
import { SceneErrorBoundary } from '../components/SceneErrorBoundary'
import { SecretEasterEggCard } from '../components/SecretEasterEggCard'
import type { OdysseyMemory } from '../data/memories'
import { useViewport } from '../hooks/useViewport'
import { BlueHeartWorldScene, ODYSSEY_CAMERA_POSITION } from '../scenes'
import type { OdysseyFinalePhase } from '../scenes/odysseyFinaleTypes'

interface BlueHeartWorldScreenProps {
  autoStartFinale?: boolean
  showFinaleButton?: boolean
  onEnterCelebration: () => void
  onFinaleReplay?: () => void
}

/**
 * Full-screen container hosting the 3D Switzerland at Night Blue Heart World.
 * Handles:
 * - Interactive smaller memory hearts & glassmorphism memory cards
 * - Hidden triple-click Easter egg on the central heart
 * - Grand Cinematic Finale sequence (merge -> transform -> particle heart -> message -> confetti -> replay)
 */
export function BlueHeartWorldScreen({
  autoStartFinale = false,
  showFinaleButton = false,
  onEnterCelebration,
  onFinaleReplay,
}: BlueHeartWorldScreenProps) {
  const { isMobile } = useViewport()
  const [canvasReady, setCanvasReady] = useState(false)
  const [minDelayElapsed, setMinDelayElapsed] = useState(false)
  const [progressStep, setProgressStep] = useState(20)

  const [selectedMemory, setSelectedMemory] = useState<OdysseyMemory | null>(null)
  const [isCardVisible, setIsCardVisible] = useState(false)
  const [isSecretOpen, setIsSecretOpen] = useState(false)

  const [finalePhase, setFinalePhase] = useState<OdysseyFinalePhase>('idle')
  const [showFinaleMessage, setShowFinaleMessage] = useState(false)
  const [showConfetti, setShowConfetti] = useState(false)
  const [showReplayButton, setShowReplayButton] = useState(false)

  const mergeProgress = useMotionValue(0)
  const transformProgress = useMotionValue(0)
  const particleHeartProgress = useMotionValue(0)

  const sequenceIdRef = useRef(0)
  const activeAnimsRef = useRef<Array<{ stop: () => void }>>([])
  const autoStartedRef = useRef(false)

  const stopFinaleAnimations = useCallback(() => {
    for (const anim of activeAnimsRef.current) {
      anim.stop()
    }
    activeAnimsRef.current = []
  }, [])

  useEffect(() => {
    const t1 = window.setTimeout(() => setProgressStep((p) => Math.max(p, 56)), 180)
    const t2 = window.setTimeout(() => setProgressStep((p) => Math.max(p, 82)), 460)
    const t3 = window.setTimeout(() => setMinDelayElapsed(true), 850)

    return () => {
      window.clearTimeout(t1)
      window.clearTimeout(t2)
      window.clearTimeout(t3)
      stopFinaleAnimations()
      disposeMemoryAudio()
    }
  }, [stopFinaleAnimations])

  const triggerFinale = useCallback(async () => {
    if (finalePhase !== 'idle') return

    stopFinaleAnimations()
    const seqId = ++sequenceIdRef.current

    setIsSecretOpen(false)
    setIsCardVisible(false)
    setSelectedMemory(null)
    setShowFinaleMessage(false)
    setShowConfetti(false)
    setShowReplayButton(false)

    mergeProgress.set(0)
    transformProgress.set(0)
    particleHeartProgress.set(0)

    // 1. Environment dims & all smaller hearts fly inward and merge into central heart
    setFinalePhase('merging')
    playHeartChime()
    const mergeAnim = animate(mergeProgress, 1, {
      duration: 2.0,
      ease: [0.42, 0, 0.58, 1],
    })
    activeAnimsRef.current = [mergeAnim]
    await mergeAnim.finished
    if (sequenceIdRef.current !== seqId) return

    // 2. Central heart grows, glows intensely, and transforms into giant particle heart
    setFinalePhase('transforming')
    playFinaleSwell()
    const txAnim = animate(transformProgress, 1, {
      duration: 1.8,
      ease: [0.22, 1, 0.36, 1],
    })
    activeAnimsRef.current = [txAnim]
    await txAnim.finished
    if (sequenceIdRef.current !== seqId) return

    // 3. Giant glowing blue particle heart blooms across the Switzerland night sky
    setFinalePhase('finale')
    const particleAnim = animate(particleHeartProgress, 1, {
      duration: 1.5,
      ease: [0.16, 1, 0.3, 1],
    })
    activeAnimsRef.current = [particleAnim]
    await particleAnim.finished
    if (sequenceIdRef.current !== seqId) return

    // 4. Reveal final birthday message
    setShowFinaleMessage(true)

    // 5. Release blue heart confetti after the message appears, then show Replay
    await new Promise((resolve) => window.setTimeout(resolve, 1100))
    if (sequenceIdRef.current !== seqId) return
    setShowConfetti(true)
    audioManager.playSfx('finaleConfetti')

    await new Promise((resolve) => window.setTimeout(resolve, 900))
    if (sequenceIdRef.current !== seqId) return
    setShowReplayButton(true)
  }, [
    finalePhase,
    mergeProgress,
    particleHeartProgress,
    stopFinaleAnimations,
    transformProgress,
  ])

  const isLoading = !(canvasReady && minDelayElapsed)

  // Launch finale cleanly after entering from the end of the birthday journey
  useEffect(() => {
    if (!autoStartFinale || isLoading || autoStartedRef.current) return
    autoStartedRef.current = true
    const timer = window.setTimeout(() => {
      void triggerFinale()
    }, 550)
    return () => window.clearTimeout(timer)
  }, [autoStartFinale, isLoading, triggerFinale])

  const handleSelectMemory = useCallback(
    (memory: OdysseyMemory) => {
      if (finalePhase !== 'idle' || selectedMemory !== null) return
      setIsSecretOpen(false)
      playMemorySelectChime()
      setIsCardVisible(false)
      setSelectedMemory(memory)
    },
    [finalePhase, selectedMemory],
  )

  const handleZoomComplete = useCallback(() => {
    audioManager.playSfx('memoryCardOpen')
    setIsCardVisible(true)
  }, [])

  const handleCloseCard = useCallback(() => {
    setIsCardVisible(false)
    setSelectedMemory(null)
  }, [])

  const handleTripleClickSecret = useCallback(() => {
    if (finalePhase !== 'idle') return
    setIsCardVisible(false)
    setSelectedMemory(null)
    playFinaleSwell()
    setIsSecretOpen(true)
  }, [finalePhase])

  const handleReplay = useCallback(async () => {
    stopFinaleAnimations()
    const seqId = ++sequenceIdRef.current

    setShowReplayButton(false)
    setShowConfetti(false)
    setShowFinaleMessage(false)

    const fadeOutAnim = animate(particleHeartProgress, 0, {
      duration: 0.6,
      ease: [0.4, 0, 0.2, 1],
    })
    activeAnimsRef.current = [fadeOutAnim]
    await fadeOutAnim.finished
    if (sequenceIdRef.current !== seqId) return

    mergeProgress.set(0)
    transformProgress.set(0)
    particleHeartProgress.set(0)
    setSelectedMemory(null)
    setIsCardVisible(false)
    setIsSecretOpen(false)
    setFinalePhase('idle')
    autoStartedRef.current = false
    onFinaleReplay?.()
  }, [
    mergeProgress,
    onFinaleReplay,
    particleHeartProgress,
    stopFinaleAnimations,
    transformProgress,
  ])

  const effectiveProgress =
    canvasReady && minDelayElapsed
      ? 100
      : canvasReady
        ? Math.max(progressStep, 90)
        : progressStep

  return (
    <motion.div
      initial={{ opacity: 0 }}
      animate={{ opacity: 1 }}
      transition={{ duration: 0.9, ease: 'easeInOut' }}
      className="relative h-dvh w-screen overflow-hidden bg-gradient-to-b from-[#010514] via-[#051633] to-[#0a2b57]"
      aria-label="The Blue Heart World 3D Scene"
    >
      <SceneErrorBoundary
        fallbackLabel="3D Blue Heart World Unavailable"
        onContinue={onEnterCelebration}
      >
        <Canvas
          className="h-full w-full touch-none"
          dpr={isMobile ? [1, 1.5] : [1, 2]}
          camera={{
            position: ODYSSEY_CAMERA_POSITION,
            fov: 50,
            near: 0.1,
            far: 120,
          }}
          gl={{ antialias: true, alpha: true }}
          onCreated={() => setCanvasReady(true)}
        >
          <Suspense fallback={null}>
            <BlueHeartWorldScene
              isMobile={isMobile}
              selectedMemory={selectedMemory}
              finalePhase={finalePhase}
              showConfetti={showConfetti}
              mergeProgress={mergeProgress}
              transformProgress={transformProgress}
              particleHeartProgress={particleHeartProgress}
              onSelectMemory={handleSelectMemory}
              onZoomComplete={handleZoomComplete}
              onTripleClickSecret={handleTripleClickSecret}
            />
          </Suspense>
        </Canvas>
      </SceneErrorBoundary>

      <OdysseyMemoryCard
        memory={selectedMemory}
        isVisible={isCardVisible && finalePhase === 'idle' && !isSecretOpen}
        onClose={handleCloseCard}
      />

      <SecretEasterEggCard
        isVisible={isSecretOpen}
        onClose={() => setIsSecretOpen(false)}
      />

      <FinaleOverlay
        isVisible={showFinaleMessage}
        showReplay={showReplayButton}
        onReplay={() => void handleReplay()}
      />

      {/* Exploration CTAs & subtle hit-faster hint (hidden during memory focus, secret modal, or finale) */}
      <AnimatePresence>
        {!isLoading &&
          finalePhase === 'idle' &&
          !autoStartFinale &&
          selectedMemory === null &&
          !isSecretOpen && (
            <motion.div
              key="odyssey-ctas"
              initial={{ opacity: 0, y: 14 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: 12 }}
              transition={{ duration: 0.5, ease: 'easeOut' }}
              className="pointer-events-none fixed inset-x-0 bottom-5 z-20 flex flex-col items-center justify-center gap-2.5 px-4 sm:bottom-8"
            >
              <p className="rounded-full border border-cyan-300/20 bg-slate-950/35 px-3.5 py-1 text-center text-[11px] tracking-wide text-cyan-100/80 backdrop-blur-md sm:text-xs">
                Hit the center heart faster — a hidden message will appear 💙
              </p>

              <div className="flex flex-wrap items-center justify-center gap-3">
                <motion.button
                  type="button"
                  onClick={onEnterCelebration}
                  whileHover={{ scale: 1.04 }}
                  whileTap={{ scale: 0.96 }}
                  className="pointer-events-auto inline-flex cursor-pointer items-center gap-2 rounded-full border border-cyan-300/35 bg-slate-950/45 px-5 py-2.5 text-xs font-medium tracking-wide text-cyan-100 shadow-[0_8px_32px_rgba(14,165,233,0.28)] backdrop-blur-xl transition-colors hover:border-cyan-200/60 hover:bg-cyan-500/20 focus:outline-none focus-visible:ring-2 focus-visible:ring-cyan-300/60 sm:text-sm"
                >
                  <span>Enter Celebration</span>
                  <span aria-hidden="true">💙</span>
                </motion.button>

                {showFinaleButton && (
                  <motion.button
                    type="button"
                    onClick={() => void triggerFinale()}
                    whileHover={{ scale: 1.04 }}
                    whileTap={{ scale: 0.96 }}
                    className="pointer-events-auto inline-flex cursor-pointer items-center gap-2 rounded-full bg-gradient-to-r from-sky-400 via-cyan-300 to-blue-400 px-5 py-2.5 text-xs font-semibold tracking-wide text-slate-950 shadow-[0_8px_32px_rgba(56,189,248,0.42)] transition-shadow hover:shadow-[0_10px_40px_rgba(103,232,249,0.62)] focus:outline-none focus-visible:ring-2 focus-visible:ring-cyan-200/80 sm:text-sm"
                  >
                    <span>Final Surprise</span>
                    <span aria-hidden="true">💙</span>
                  </motion.button>
                )}
              </div>
            </motion.div>
          )}
      </AnimatePresence>

      <LoadingScreen isVisible={isLoading} progress={effectiveProgress} />
    </motion.div>
  )
}
