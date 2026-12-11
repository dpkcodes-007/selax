import { motion } from 'framer-motion'
import { EXPERIENCE_CONFIG } from '../config/experience'

interface NextChapterPlaceholderScreenProps {
  onBackToCelebration: () => void
}

/**
 * Smooth transition placeholder screen following Slide 3 (Blue Balloon Blast).
 * Ready for upcoming Stage 6 (cake, gallery, letter, and final celebration).
 */
export function NextChapterPlaceholderScreen({
  onBackToCelebration,
}: NextChapterPlaceholderScreenProps) {
  return (
    <div className="relative z-20 flex min-h-dvh w-full items-center justify-center px-4 py-8 text-center">
      <motion.section
        initial={{ opacity: 0, scale: 0.94, y: 20, filter: 'blur(8px)' }}
        animate={{ opacity: 1, scale: 1, y: 0, filter: 'blur(0px)' }}
        exit={{ opacity: 0, scale: 0.96, filter: 'blur(8px)' }}
        transition={{ duration: 0.8, ease: [0.22, 1, 0.36, 1] }}
        className="w-full max-w-md rounded-3xl border border-cyan-200/25 bg-slate-950/45 px-7 py-8 shadow-[0_24px_80px_rgba(14,165,233,0.28)] backdrop-blur-2xl sm:px-9 sm:py-10"
        aria-label="Next Birthday Chapter"
      >
        <motion.div
          className="text-5xl drop-shadow-[0_0_24px_rgba(56,189,248,0.7)]"
          animate={{ scale: [1, 1.14, 1] }}
          transition={{ duration: 2, repeat: Infinity, ease: 'easeInOut' }}
        >
          💙
        </motion.div>
        <h2 className="mt-4 font-serif text-2xl font-semibold tracking-wide text-sky-50 sm:text-3xl">
          More Magic Awaits, {EXPERIENCE_CONFIG.honoreeName}
        </h2>
        <p className="mt-2.5 text-sm leading-relaxed text-cyan-100/80 sm:text-base">
          The next chapter of your {EXPERIENCE_CONFIG.age}st birthday adventure continues soon.
        </p>

        <motion.button
          type="button"
          onClick={onBackToCelebration}
          whileHover={{ scale: 1.04 }}
          whileTap={{ scale: 0.96 }}
          className="mt-6 cursor-pointer rounded-full border border-cyan-300/35 bg-cyan-500/15 px-5 py-2 text-xs font-medium tracking-wide text-cyan-100 transition-colors hover:border-cyan-200/60 hover:bg-cyan-400/25 focus:outline-none focus-visible:ring-2 focus-visible:ring-cyan-300/60 sm:text-sm"
        >
          ← Back to Personal Letter
        </motion.button>
      </motion.section>
    </div>
  )
}
