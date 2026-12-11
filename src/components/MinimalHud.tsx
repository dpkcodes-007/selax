import { AnimatePresence, motion } from 'framer-motion'

interface MinimalHudProps {
  showHint: boolean
}

/**
 * Minimal corner brand mark and subtle bottom hint text.
 */
export function MinimalHud({ showHint }: MinimalHudProps) {
  return (
    <>
      {/* Top-left subtle blue heart logo */}
      <motion.div
        initial={{ opacity: 0, y: -8 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.7, ease: 'easeOut' }}
        className="pointer-events-none fixed top-4 left-4 z-20 flex items-center gap-2 rounded-full border border-cyan-300/15 bg-slate-950/30 px-3 py-1.5 backdrop-blur-md select-none sm:top-5 sm:left-5"
      >
        <span
          className="text-base drop-shadow-[0_0_10px_rgba(56,189,248,0.75)] sm:text-lg"
          aria-hidden="true"
        >
          💙
        </span>
        <span className="text-xs font-medium tracking-wider text-cyan-100/85 sm:text-sm">
          Blue Heart World
        </span>
      </motion.div>

      {/* Bottom exploration hint */}
      <AnimatePresence>
        {showHint && (
          <motion.div
            key="discovery-hint"
            initial={{ opacity: 0, y: 8 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: 8 }}
            transition={{ duration: 0.5, ease: 'easeOut' }}
            className="pointer-events-none fixed inset-x-0 bottom-5 z-20 flex justify-center px-4 select-none sm:bottom-7"
          >
            <p className="rounded-full border border-cyan-300/15 bg-slate-950/35 px-4 py-1.5 text-center text-xs tracking-wide text-cyan-100/80 backdrop-blur-md sm:text-sm">
              Click the glowing hearts to discover memories.
            </p>
          </motion.div>
        )}
      </AnimatePresence>
    </>
  )
}
