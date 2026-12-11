import { AnimatePresence, motion } from 'framer-motion'
import { EXPERIENCE_CONFIG } from '../config/experience'

interface LoadingScreenProps {
  isVisible?: boolean
  progress?: number
}

/**
 * Full-screen responsive loading overlay featuring a gently pulsing blue heart
 * and optional loading progress indicator.
 */
export function LoadingScreen({
  isVisible = true,
  progress,
}: LoadingScreenProps) {
  const hasProgress = typeof progress === 'number'
  const clamped = hasProgress
    ? Math.max(0, Math.min(100, Math.round(progress)))
    : 0

  return (
    <AnimatePresence>
      {isVisible && (
        <motion.div
          key="odyssey-loading-screen"
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          transition={{ duration: 0.75, ease: 'easeInOut' }}
          className="odyssey-backdrop fixed inset-0 z-50 flex min-h-dvh w-screen flex-col items-center justify-center px-6 text-center select-none"
          role="status"
          aria-live="polite"
          aria-label={`Loading ${EXPERIENCE_CONFIG.title}`}
        >
          <div className="relative flex items-center justify-center">
            <motion.div
              aria-hidden="true"
              className="absolute h-28 w-28 rounded-full bg-cyan-400/25 blur-2xl sm:h-36 sm:w-36"
              animate={{
                scale: [0.92, 1.32, 0.92],
                opacity: [0.3, 0.68, 0.3],
              }}
              transition={{
                duration: 2.6,
                repeat: Infinity,
                ease: 'easeInOut',
              }}
            />

            <motion.span
              className="relative text-5xl drop-shadow-[0_0_24px_rgba(56,189,248,0.65)] sm:text-6xl"
              animate={{
                scale: [1, 1.14, 1],
                opacity: [0.88, 1, 0.88],
              }}
              transition={{
                duration: 1.8,
                repeat: Infinity,
                ease: 'easeInOut',
              }}
            >
              💙
            </motion.span>
          </div>

          <motion.p
            initial={{ opacity: 0, y: 6 }}
            animate={{ opacity: 0.82, y: 0 }}
            transition={{ delay: 0.25, duration: 0.8, ease: 'easeOut' }}
            className="mt-6 text-xs font-medium tracking-[0.28em] text-sky-100/80 uppercase sm:text-sm"
          >
            {EXPERIENCE_CONFIG.displayName}
          </motion.p>

          {hasProgress && (
            <div className="mt-6 flex w-48 flex-col items-center gap-2 sm:w-56">
              <div className="h-1.5 w-full overflow-hidden rounded-full bg-cyan-950/80 ring-1 ring-cyan-300/20">
                <motion.div
                  className="h-full rounded-full bg-gradient-to-r from-sky-400 via-cyan-300 to-blue-400 shadow-[0_0_12px_rgba(56,189,248,0.8)]"
                  initial={{ width: '0%' }}
                  animate={{ width: `${clamped}%` }}
                  transition={{ duration: 0.25, ease: 'easeOut' }}
                />
              </div>
              <span className="text-xs font-medium tracking-widest text-cyan-200/75 tabular-nums">
                {clamped}%
              </span>
            </div>
          )}
        </motion.div>
      )}
    </AnimatePresence>
  )
}
