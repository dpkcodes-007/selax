import { AnimatePresence, motion } from 'framer-motion'
import { useCallback, useEffect, useMemo, useRef, useState } from 'react'
import {
  disposeLetterAudio,
  playLetterOpenSound,
  startLetterBackgroundMusic,
  stopLetterBackgroundMusic,
} from '../audio/letterAudio'
import { getBirthdayLetterParagraphs } from '../data/letter'

type LetterPhase =
  | 'sealed'
  | 'seal-glow'
  | 'flap-open'
  | 'sliding-out'
  | 'opened'

interface PersonalLetterScreenProps {
  onBackToGallery: () => void
  onContinueNext: () => void
}

const PAUSE_STEPS_BETWEEN_PARAGRAPHS = 12

/**
 * Stage 8: Personal Birthday Letter & Envelope Opening Experience.
 * Preserves the Switzerland + Northern Lights backdrop while animating a
 * sealed white-and-blue envelope opening into a readable, scrollable letter.
 */
export function PersonalLetterScreen({
  onBackToGallery,
  onContinueNext,
}: PersonalLetterScreenProps) {
  const [phase, setPhase] = useState<LetterPhase>('sealed')
  const [revealedUnits, setRevealedUnits] = useState(0)
  const timersRef = useRef<number[]>([])
  const letterBodyRef = useRef<HTMLDivElement>(null)

  const paragraphs = useMemo(() => getBirthdayLetterParagraphs(), [])
  const paragraphTokens = useMemo(
    () => paragraphs.map((p) => Array.from(p)),
    [paragraphs],
  )
  const totalChars = useMemo(
    () => paragraphTokens.reduce((sum, t) => sum + t.length, 0),
    [paragraphTokens],
  )
  const totalUnits = useMemo(
    () =>
      paragraphTokens.reduce(
        (sum, t, idx) =>
          sum + t.length + (idx < paragraphTokens.length - 1 ? PAUSE_STEPS_BETWEEN_PARAGRAPHS : 0),
        0,
      ),
    [paragraphTokens],
  )
  const stepDelayMs = totalChars > 600 ? 12 : 24

  const clearTimers = useCallback(() => {
    for (const id of timersRef.current) {
      window.clearTimeout(id)
    }
    timersRef.current = []
  }, [])

  useEffect(() => {
    return () => {
      clearTimers()
      disposeLetterAudio()
    }
  }, [clearTimers])

  // Run the letter text sequentially 1 by 1 once opened
  useEffect(() => {
    if (phase !== 'opened' || revealedUnits >= totalUnits) return

    const timer = window.setTimeout(() => {
      setRevealedUnits((prev) => Math.min(totalUnits, prev + 1))
    }, stepDelayMs)

    return () => window.clearTimeout(timer)
  }, [phase, revealedUnits, stepDelayMs, totalUnits])

  // Keep the latest line scrolled into view for long letters while typing
  useEffect(() => {
    if (phase !== 'opened' || !letterBodyRef.current) return
    letterBodyRef.current.scrollTop = letterBodyRef.current.scrollHeight
  }, [phase, revealedUnits])

  const handleOpenEnvelope = () => {
    if (phase !== 'sealed') return

    clearTimers()
    playLetterOpenSound()
    startLetterBackgroundMusic()
    setRevealedUnits(0)

    setPhase('seal-glow')

    timersRef.current.push(
      window.setTimeout(() => {
        setPhase('flap-open')
      }, 420),
    )
    timersRef.current.push(
      window.setTimeout(() => {
        setPhase('sliding-out')
      }, 920),
    )
    timersRef.current.push(
      window.setTimeout(() => {
        setPhase('opened')
      }, 1720),
    )
  }

  const handleCloseLetter = useCallback(() => {
    stopLetterBackgroundMusic()
    clearTimers()
    setRevealedUnits(0)
    setPhase('sealed')
  }, [clearTimers])

  const handleBackToGallery = () => {
    stopLetterBackgroundMusic()
    onBackToGallery()
  }

  const handleContinueNext = () => {
    stopLetterBackgroundMusic()
    onContinueNext()
  }

  useEffect(() => {
    if (phase !== 'opened') return
    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        handleCloseLetter()
      }
    }
    window.addEventListener('keydown', handleKeyDown)
    return () => window.removeEventListener('keydown', handleKeyDown)
  }, [handleCloseLetter, phase])

  const isFlapOpen =
    phase === 'flap-open' || phase === 'sliding-out' || phase === 'opened'
  const isSlidingOut = phase === 'sliding-out' || phase === 'opened'
  const isSealGlowing = phase !== 'sealed'

  const visibleParagraphs = useMemo(() => {
    let cursor = revealedUnits
    return paragraphTokens.map((tokens, idx) => {
      if (cursor <= 0) {
        return { text: '', isTyping: false, started: false }
      }
      const count = Math.min(tokens.length, cursor)
      const isTyping = cursor < tokens.length && phase === 'opened'
      cursor -=
        tokens.length +
        (idx < paragraphTokens.length - 1 ? PAUSE_STEPS_BETWEEN_PARAGRAPHS : 0)
      return {
        text: tokens.slice(0, count).join(''),
        isTyping,
        started: true,
      }
    })
  }, [paragraphTokens, phase, revealedUnits])

  return (
    <motion.div
      initial={{ opacity: 0 }}
      animate={{ opacity: 1 }}
      exit={{ opacity: 0 }}
      transition={{ duration: 0.75, ease: 'easeInOut' }}
      className="relative z-20 flex min-h-dvh w-screen flex-col items-center justify-center overflow-x-hidden overflow-y-auto px-3 pt-16 pb-6 sm:px-6 sm:pt-20 sm:pb-8"
      aria-label="Personal Birthday Letter"
    >
      {/* Top-left return to gallery */}
      <motion.button
        type="button"
        onClick={handleBackToGallery}
        initial={{ opacity: 0, y: -8 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.6 }}
        whileHover={{ scale: 1.04 }}
        whileTap={{ scale: 0.96 }}
        className="fixed top-4 left-4 z-30 cursor-pointer rounded-full border border-cyan-300/25 bg-slate-950/50 px-3.5 py-2 text-xs font-medium tracking-wide text-cyan-100/90 backdrop-blur-md transition-colors hover:border-cyan-200/55 hover:bg-cyan-500/20 focus:outline-none focus-visible:ring-2 focus-visible:ring-cyan-300/60 sm:top-5 sm:left-5 sm:text-sm"
      >
        ← Back to Gallery
      </motion.button>

      <AnimatePresence mode="wait">
        {phase !== 'opened' ? (
          <motion.div
            key="envelope-stage"
            initial={{ opacity: 0, y: 20, scale: 0.95 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            exit={{ opacity: 0, y: -24, scale: 0.95, filter: 'blur(8px)' }}
            transition={{ duration: 0.6, ease: [0.22, 1, 0.36, 1] }}
            className="relative flex flex-col items-center text-center"
          >
            <p className="mb-5 font-serif text-base font-medium tracking-wide text-sky-50 drop-shadow-[0_0_16px_rgba(56,189,248,0.45)] sm:mb-9 sm:text-2xl">
              A little something from me to you
            </p>

            {/* Floating Premium White & Soft Blue Envelope */}
            <motion.div
              animate={
                phase === 'sealed'
                  ? { y: [0, -8, 0] }
                  : { y: 0 }
              }
              transition={{
                duration: 3.4,
                repeat: phase === 'sealed' ? Infinity : 0,
                ease: 'easeInOut',
              }}
              onClick={handleOpenEnvelope}
              role="button"
              tabIndex={0}
              aria-label="Open envelope"
              onKeyDown={(e) => {
                if (e.key === 'Enter' || e.key === ' ') {
                  e.preventDefault()
                  handleOpenEnvelope()
                }
              }}
              className={`group relative h-[min(210px,34vh)] w-[min(305px,calc(100vw-1.5rem))] sm:h-[min(250px,38vh)] sm:w-[min(390px,85vw)] ${
                phase === 'sealed' ? 'cursor-pointer' : 'cursor-default'
              }`}
              style={{ perspective: '1000px' }}
            >
              {/* Glowing cyan aura behind envelope */}
              <div
                aria-hidden="true"
                className="pointer-events-none absolute -inset-3 rounded-3xl bg-cyan-400/20 blur-2xl transition-opacity duration-500 group-hover:bg-cyan-300/30"
              />

              {/* Envelope base interior */}
              <div className="relative h-full w-full overflow-visible rounded-2xl border border-sky-200/70 bg-gradient-to-b from-[#e8f2ff] to-[#dbeafe] shadow-[0_24px_70px_rgba(14,165,233,0.35)]">
                {/* Sliding letter sheet tucked inside the pocket */}
                <motion.div
                  aria-hidden="true"
                  initial={{ y: 12, opacity: 0.92 }}
                  animate={
                    isSlidingOut
                      ? { y: -115, opacity: 1, scale: 1.02 }
                      : { y: 12, opacity: 0.95, scale: 1 }
                  }
                  transition={{ duration: 0.8, ease: [0.22, 1, 0.36, 1] }}
                  className="absolute inset-x-4 top-3 bottom-3 z-10 rounded-xl border border-sky-200/80 bg-gradient-to-b from-[#ffffff] via-[#f7fbff] to-[#edf5ff] p-4 shadow-lg"
                >
                  <div className="mx-auto mb-2 flex items-center justify-center gap-1.5 text-xs font-serif text-sky-700/80">
                    <span>For Selax</span>
                  </div>
                  <div className="space-y-2 opacity-45">
                    <div className="h-1.5 w-3/4 rounded-full bg-sky-300/60" />
                    <div className="h-1.5 w-full rounded-full bg-sky-200/60" />
                    <div className="h-1.5 w-5/6 rounded-full bg-sky-200/60" />
                    <div className="h-1.5 w-2/3 rounded-full bg-sky-200/60" />
                  </div>
                </motion.div>

                {/* Front envelope pocket folds (masks the lower part of the letter sheet) */}
                <svg
                  viewBox="0 0 390 250"
                  preserveAspectRatio="none"
                  className="pointer-events-none relative z-20 h-full w-full rounded-2xl"
                  aria-hidden="true"
                >
                  <defs>
                    <linearGradient id="envLeft" x1="0" y1="0" x2="1" y2="1">
                      <stop offset="0%" stopColor="#f8fbff" />
                      <stop offset="100%" stopColor="#e2efff" />
                    </linearGradient>
                    <linearGradient id="envBottom" x1="0" y1="0" x2="0" y2="1">
                      <stop offset="0%" stopColor="#ffffff" />
                      <stop offset="100%" stopColor="#dfeeff" />
                    </linearGradient>
                  </defs>
                  {/* Left & right side folds */}
                  <polygon points="0,0 195,132 0,250" fill="url(#envLeft)" />
                  <polygon points="390,0 195,132 390,250" fill="url(#envLeft)" />
                  {/* Bottom fold */}
                  <polygon
                    points="0,250 195,118 390,250"
                    fill="url(#envBottom)"
                    stroke="#bae6fd"
                    strokeOpacity="0.65"
                    strokeWidth="1.5"
                  />
                </svg>

                {/* Top triangular flap that hinges open in 3D */}
                <motion.div
                  initial={{ rotateX: 0 }}
                  animate={{ rotateX: isFlapOpen ? -175 : 0 }}
                  transition={{ duration: 0.65, ease: [0.22, 1, 0.36, 1] }}
                  style={{
                    transformOrigin: 'top center',
                    transformStyle: 'preserve-3d',
                    zIndex: isFlapOpen ? 5 : 30,
                  }}
                  className="pointer-events-none absolute inset-x-0 top-0 h-[58%]"
                >
                  <svg
                    viewBox="0 0 390 145"
                    preserveAspectRatio="none"
                    className="h-full w-full drop-shadow-[0_6px_12px_rgba(14,165,233,0.18)]"
                    aria-hidden="true"
                  >
                    <defs>
                      <linearGradient id="envFlap" x1="0" y1="0" x2="0" y2="1">
                        <stop offset="0%" stopColor="#ffffff" />
                        <stop offset="100%" stopColor="#d8ebff" />
                      </linearGradient>
                    </defs>
                    <polygon
                      points="0,0 390,0 195,142"
                      fill="url(#envFlap)"
                      stroke="#bae6fd"
                      strokeOpacity="0.8"
                      strokeWidth="1.5"
                    />
                  </svg>
                </motion.div>

                {/* Blue Heart Wax Seal */}
                <motion.div
                  aria-hidden="true"
                  animate={
                    isSealGlowing
                      ? {
                          scale: [1, 1.32, 0.85],
                          opacity: [1, 1, 0],
                        }
                      : {
                          scale: [1, 1.07, 1],
                          opacity: 1,
                        }
                  }
                  transition={
                    isSealGlowing
                      ? { duration: 0.5, ease: 'easeOut' }
                      : { duration: 2.2, repeat: Infinity, ease: 'easeInOut' }
                  }
                  className="pointer-events-none absolute top-[48%] left-1/2 z-40 flex h-14 w-14 -translate-x-1/2 -translate-y-1/2 items-center justify-center rounded-full border-2 border-cyan-200/80 bg-gradient-to-br from-sky-400 via-blue-500 to-cyan-600 shadow-[0_0_28px_rgba(56,189,248,0.8)]"
                >
                  <span className="text-2xl drop-shadow-[0_2px_6px_rgba(2,6,23,0.45)]">
                    💙
                  </span>
                </motion.div>
              </div>
            </motion.div>

            {/* Clear Interactive Open Button */}
            <motion.button
              type="button"
              onClick={handleOpenEnvelope}
              disabled={phase !== 'sealed'}
              whileHover={phase === 'sealed' ? { scale: 1.04 } : undefined}
              whileTap={phase === 'sealed' ? { scale: 0.96 } : undefined}
              className="mt-6 inline-flex cursor-pointer items-center gap-2 rounded-full bg-gradient-to-r from-sky-400 via-cyan-300 to-blue-400 px-6 py-2.5 text-xs font-semibold tracking-wide text-slate-950 shadow-[0_12px_36px_rgba(56,189,248,0.42)] transition-shadow hover:shadow-[0_14px_44px_rgba(103,232,249,0.65)] focus:outline-none focus-visible:ring-2 focus-visible:ring-cyan-200/80 disabled:cursor-default disabled:opacity-75 sm:mt-8 sm:px-7 sm:py-3 sm:text-base"
            >
              <span>{phase === 'sealed' ? 'Open Your Letter' : 'Opening...'}</span>
            </motion.button>
          </motion.div>
        ) : (
          /* Expanded Readable Paper View */
          <motion.article
            key="opened-letter"
            initial={{ opacity: 0, y: 36, scale: 0.9, filter: 'blur(8px)' }}
            animate={{ opacity: 1, y: 0, scale: 1, filter: 'blur(0px)' }}
            exit={{ opacity: 0, y: 24, scale: 0.94, filter: 'blur(6px)' }}
            transition={{ duration: 0.75, ease: [0.22, 1, 0.36, 1] }}
            className="relative flex max-h-[calc(100dvh-5.5rem)] w-full max-w-xl flex-col rounded-3xl border border-cyan-200/70 bg-gradient-to-b from-[#fcfdff]/95 via-[#f5f9ff]/95 to-[#eaf4ff]/95 p-4 text-slate-800 shadow-[0_28px_90px_rgba(14,165,233,0.4)] backdrop-blur-md sm:max-h-[calc(100dvh-7rem)] sm:p-9"
            role="dialog"
            aria-modal="false"
            aria-label="Birthday Letter Message"
          >
            {/* Subtle paper fiber sheen & soft blue border trim */}
            <div
              aria-hidden="true"
              className="pointer-events-none absolute inset-3 rounded-2xl border border-sky-300/35"
            />

            {/* Header ornament & close icon */}
            <div className="relative flex items-center justify-between pb-3">
              <div className="inline-flex min-w-0 items-center gap-2">
                <span className="text-xs font-semibold tracking-[0.12em] text-sky-700/85 uppercase sm:tracking-[0.2em]">
                  For Selva Laxmi
                </span>
              </div>
              <motion.button
                type="button"
                onClick={handleCloseLetter}
                whileHover={{ scale: 1.08 }}
                whileTap={{ scale: 0.94 }}
                aria-label="Close letter"
                className="flex h-9 w-9 cursor-pointer items-center justify-center rounded-full border border-sky-300/50 bg-sky-50 text-sm text-sky-800 transition-colors hover:bg-sky-100 focus:outline-none focus-visible:ring-2 focus-visible:ring-sky-400"
              >
                ✕
              </motion.button>
            </div>

            {/* Subtle stationery divider */}
            <div
              aria-hidden="true"
              className="relative mb-3 flex items-center gap-3 sm:mb-4"
            >
              <div className="h-px flex-1 bg-gradient-to-r from-transparent via-sky-300/60 to-sky-400/50" />
              <div className="h-px flex-1 bg-gradient-to-l from-transparent via-sky-300/60 to-sky-400/50" />
            </div>

            {/* Scrollable letter body (text runs 1 by 1 smoothly across paragraphs) */}
            <div
              ref={letterBodyRef}
              className="relative min-h-[120px] max-h-[45dvh] flex-1 space-y-3 overflow-y-auto pr-2 [scrollbar-width:thin] [scrollbar-color:rgba(14,165,233,0.35)_transparent] sm:min-h-[190px] sm:max-h-[50dvh] sm:space-y-5"
            >
              {visibleParagraphs.map((item, idx) =>
                item.started ? (
                  <p
                    key={idx}
                    className={
                      idx === 0
                        ? 'font-serif text-lg font-semibold tracking-wide text-slate-900 sm:text-2xl'
                        : idx === paragraphTokens.length - 1
                          ? 'pt-1 font-serif text-base font-semibold tracking-wide text-sky-700 sm:text-xl'
                          : 'font-serif text-sm leading-relaxed text-slate-700 sm:text-lg sm:leading-loose'
                    }
                  >
                    {item.text}
                    {item.isTyping && (
                      <span
                        aria-hidden="true"
                        className="ml-0.5 inline-block h-4 w-0.5 animate-pulse bg-sky-500 align-middle"
                      />
                    )}
                  </p>
                ) : null,
              )}
            </div>

            {/* Footer actions: Close/Return or Continue */}
            <motion.div
              initial={{ opacity: 0, y: 10 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: 0.85, duration: 0.55 }}
              className="relative mt-4 flex flex-col-reverse items-stretch justify-between gap-2 border-t border-sky-200/70 pt-3 sm:mt-6 sm:flex-row sm:items-center sm:gap-3 sm:pt-4"
            >
              <motion.button
                type="button"
                onClick={handleCloseLetter}
                whileHover={{ scale: 1.03 }}
                whileTap={{ scale: 0.97 }}
                className="cursor-pointer rounded-full border border-sky-300/70 bg-white/80 px-4 py-2 text-center text-xs font-medium tracking-wide text-sky-900 transition-colors hover:bg-sky-50 focus:outline-none focus-visible:ring-2 focus-visible:ring-sky-400 sm:text-sm"
              >
                Fold Envelope
              </motion.button>

              <motion.button
                type="button"
                onClick={handleContinueNext}
                whileHover={{ scale: 1.03 }}
                whileTap={{ scale: 0.97 }}
                className="cursor-pointer rounded-full bg-gradient-to-r from-sky-500 via-cyan-500 to-blue-500 px-5 py-2 text-center text-xs font-semibold tracking-wide text-white shadow-[0_8px_24px_rgba(14,165,233,0.35)] transition-shadow hover:shadow-[0_10px_30px_rgba(14,165,233,0.5)] focus:outline-none focus-visible:ring-2 focus-visible:ring-sky-400 sm:text-sm"
              >
                Final Surprise
              </motion.button>
            </motion.div>
          </motion.article>
        )}
      </AnimatePresence>
    </motion.div>
  )
}
