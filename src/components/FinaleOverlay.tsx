import { AnimatePresence, motion } from 'framer-motion'
import { FINALE_MESSAGE } from '../data/finale'

interface FinaleOverlayProps {
  isVisible: boolean
  showReplay: boolean
  onReplay: () => void
}

/**
 * Grand Finale birthday message reveal and Replay button,
 * framed cleanly in the lower viewport so the giant particle heart shines above.
 */
export function FinaleOverlay({
  isVisible,
  showReplay,
  onReplay,
}: FinaleOverlayProps) {
  return (
    <AnimatePresence>
      {isVisible && (
        <div className="pointer-events-none fixed inset-x-0 bottom-5 z-30 flex justify-center px-4 sm:bottom-9">
          <motion.section
            key="grand-finale-message"
            initial={{ opacity: 0, y: 26, scale: 0.95, filter: 'blur(10px)' }}
            animate={{ opacity: 1, y: 0, scale: 1, filter: 'blur(0px)' }}
            exit={{ opacity: 0, y: 18, scale: 0.96, filter: 'blur(8px)' }}
            transition={{ duration: 0.95, ease: [0.22, 1, 0.36, 1] }}
            className="pointer-events-auto relative w-full max-w-xl rounded-3xl border border-cyan-200/30 bg-slate-950/45 px-6 py-6 text-center text-cyan-50 shadow-[0_24px_85px_rgba(14,165,233,0.34)] backdrop-blur-xl sm:px-10 sm:py-8"
            aria-label="Birthday Finale Message"
          >
            <div
              aria-hidden="true"
              className="pointer-events-none absolute inset-0 rounded-3xl bg-gradient-to-b from-cyan-300/12 via-transparent to-blue-500/12"
            />

            <motion.h1
              initial={{ opacity: 0, y: 12 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: 0.25, duration: 0.85, ease: [0.22, 1, 0.36, 1] }}
              className="relative bg-gradient-to-r from-sky-100 via-cyan-200 to-blue-100 bg-clip-text font-serif text-2xl font-bold tracking-wide text-transparent drop-shadow-[0_0_24px_rgba(56,189,248,0.65)] sm:text-4xl"
            >
              {FINALE_MESSAGE.heading}
            </motion.h1>

            <motion.p
              initial={{ opacity: 0, y: 10 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: 0.65, duration: 0.8, ease: [0.22, 1, 0.36, 1] }}
              className="relative mt-3 text-sm tracking-wide text-cyan-100/90 sm:text-lg"
            >
              {FINALE_MESSAGE.subtext}
            </motion.p>

            <AnimatePresence>
              {showReplay && (
                <motion.div
                  key="finale-replay-wrap"
                  initial={{ opacity: 0, y: 10 }}
                  animate={{ opacity: 1, y: 0 }}
                  exit={{ opacity: 0 }}
                  transition={{ duration: 0.6, ease: [0.22, 1, 0.36, 1] }}
                  className="relative mt-6 flex justify-center"
                >
                  <motion.button
                    type="button"
                    onClick={onReplay}
                    whileHover={{ scale: 1.04 }}
                    whileTap={{ scale: 0.96 }}
                    className="inline-flex cursor-pointer items-center gap-2 rounded-full border border-cyan-300/40 bg-cyan-500/15 px-6 py-2.5 text-xs font-medium tracking-wide text-cyan-100 shadow-[0_0_24px_rgba(34,211,238,0.24)] transition-colors hover:border-cyan-200/65 hover:bg-cyan-400/25 focus:outline-none focus-visible:ring-2 focus-visible:ring-cyan-300/65 sm:text-sm"
                  >
                    <span aria-hidden="true">↺</span>
                    Replay Experience
                  </motion.button>
                </motion.div>
              )}
            </AnimatePresence>
          </motion.section>
        </div>
      )}
    </AnimatePresence>
  )
}
