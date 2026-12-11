import { motion } from 'framer-motion'
import { EXPERIENCE_CONFIG } from '../config/experience'

/**
 * Clean post-login transition screen for Stage 2 completion.
 * Subsequent celebration, memories, and 3D Odyssey stages will mount here.
 */
export function UnlockedTransitionScreen() {
  return (
    <div className="relative z-20 flex min-h-dvh w-full items-center justify-center px-4 py-8 text-center">
      <motion.section
        initial={{ opacity: 0, scale: 0.94, y: 18, filter: 'blur(8px)' }}
        animate={{ opacity: 1, scale: 1, y: 0, filter: 'blur(0px)' }}
        transition={{ duration: 0.85, ease: [0.22, 1, 0.36, 1] }}
        className="w-full max-w-md rounded-3xl border border-cyan-200/25 bg-slate-950/40 px-7 py-8 shadow-[0_24px_80px_rgba(14,165,233,0.28)] backdrop-blur-2xl sm:px-9 sm:py-10"
        aria-label="Unlocked Welcome"
      >
        <motion.div
          className="text-5xl drop-shadow-[0_0_24px_rgba(56,189,248,0.7)]"
          animate={{ scale: [1, 1.14, 1] }}
          transition={{ duration: 2, repeat: Infinity, ease: 'easeInOut' }}
        >
          💙
        </motion.div>
        <h2 className="mt-4 font-serif text-2xl font-semibold tracking-wide text-sky-50 sm:text-3xl">
          Welcome, {EXPERIENCE_CONFIG.honoreeName}
        </h2>
        <p className="mt-2.5 text-sm leading-relaxed text-cyan-100/80 sm:text-base">
          Your {EXPERIENCE_CONFIG.age}st birthday adventure awaits.
        </p>
      </motion.section>
    </div>
  )
}
