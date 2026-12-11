import { AnimatePresence, motion } from 'framer-motion'
import { BIRTHDAY_NOTE } from '../data/memories'

interface BirthdayOverlayProps {
  isVisible: boolean
  onReplay: () => void
}

export function BirthdayOverlay({ isVisible, onReplay }: BirthdayOverlayProps) {
  return (
    <AnimatePresence>
      {isVisible && (
        <div className="pointer-events-none fixed inset-x-0 bottom-5 z-30 flex justify-center px-4 sm:bottom-10">
          <motion.section
            key="birthday-overlay"
            initial={{ opacity: 0, y: 28, scale: 0.96, filter: 'blur(10px)' }}
            animate={{ opacity: 1, y: 0, scale: 1, filter: 'blur(0px)' }}
            exit={{ opacity: 0, y: 20, scale: 0.96, filter: 'blur(8px)' }}
            transition={{ duration: 0.9, ease: [0.22, 1, 0.36, 1] }}
            className="pointer-events-auto relative max-h-[65vh] w-full max-w-xl overflow-y-auto rounded-3xl border border-cyan-300/25 bg-slate-950/45 px-5 py-5 text-center text-cyan-50 shadow-[0_24px_80px_rgba(6,182,212,0.28)] backdrop-blur-xl sm:px-10 sm:py-8"
            aria-label="Birthday Message"
          >
            <div
              aria-hidden="true"
              className="pointer-events-none absolute inset-0 rounded-3xl bg-gradient-to-b from-cyan-400/10 via-transparent to-blue-500/10"
            />

            <motion.h1
              initial={{ opacity: 0, y: 12 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: 0.2, duration: 0.75, ease: [0.22, 1, 0.36, 1] }}
              className="relative font-serif text-2xl font-semibold tracking-wide text-cyan-100 drop-shadow-[0_0_18px_rgba(56,189,248,0.45)] sm:text-4xl"
            >
              {BIRTHDAY_NOTE.heading}
            </motion.h1>

            <motion.p
              initial={{ opacity: 0, y: 10 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: 0.45, duration: 0.75, ease: [0.22, 1, 0.36, 1] }}
              className="relative mt-4 text-sm leading-relaxed text-cyan-100/90 sm:text-base"
            >
              {BIRTHDAY_NOTE.message}
            </motion.p>

            <motion.p
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              transition={{ delay: 0.7, duration: 0.7 }}
              className="relative mt-3 font-serif text-sm italic text-cyan-300/80"
            >
              — {BIRTHDAY_NOTE.signature}
            </motion.p>

            <motion.div
              initial={{ opacity: 0, y: 8 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: 0.9, duration: 0.65, ease: [0.22, 1, 0.36, 1] }}
              className="relative mt-6 flex justify-center"
            >
              <motion.button
                type="button"
                onClick={onReplay}
                whileHover={{ scale: 1.04 }}
                whileTap={{ scale: 0.96 }}
                className="inline-flex cursor-pointer items-center gap-2 rounded-full border border-cyan-300/35 bg-cyan-500/15 px-5 py-2.5 text-sm font-medium tracking-wide text-cyan-100 shadow-[0_0_20px_rgba(34,211,238,0.2)] transition-colors hover:border-cyan-200/60 hover:bg-cyan-400/25 focus:outline-none focus-visible:ring-2 focus-visible:ring-cyan-300/60"
              >
                <span aria-hidden="true">↺</span>
                Replay Experience
              </motion.button>
            </motion.div>
          </motion.section>
        </div>
      )}
    </AnimatePresence>
  )
}
