import { AnimatePresence, motion } from 'framer-motion'
import { useEffect } from 'react'
import type { HeartMemory } from '../data/memories'

interface FloatingMemoryCardProps {
  memory: HeartMemory | null
  isVisible: boolean
  onClose: () => void
}

export function FloatingMemoryCard({
  memory,
  isVisible,
  onClose,
}: FloatingMemoryCardProps) {
  useEffect(() => {
    if (!isVisible) return

    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        onClose()
      }
    }

    window.addEventListener('keydown', handleKeyDown)
    return () => window.removeEventListener('keydown', handleKeyDown)
  }, [isVisible, onClose])

  return (
    <AnimatePresence>
      {isVisible && memory && (
        <div className="pointer-events-none fixed inset-x-0 bottom-6 z-30 flex justify-center px-4 sm:bottom-12">
          <motion.article
            key={memory.id}
            initial={{ opacity: 0, y: 26, scale: 0.94, filter: 'blur(8px)' }}
            animate={{ opacity: 1, y: 0, scale: 1, filter: 'blur(0px)' }}
            exit={{ opacity: 0, y: 18, scale: 0.96, filter: 'blur(6px)' }}
            transition={{ duration: 0.48, ease: [0.22, 1, 0.36, 1] }}
            className="pointer-events-auto relative max-h-[60vh] w-full max-w-md overflow-y-auto rounded-2xl border border-cyan-300/25 bg-slate-950/45 p-5 text-cyan-50 shadow-[0_20px_65px_rgba(8,145,178,0.28)] backdrop-blur-xl sm:p-6"
            role="dialog"
            aria-modal="false"
            aria-labelledby="memory-card-title"
          >
            <div
              aria-hidden="true"
              className="pointer-events-none absolute inset-0 rounded-2xl bg-gradient-to-br from-cyan-400/12 via-transparent to-blue-500/10"
            />

            <div className="relative flex items-start justify-between gap-4">
              <div className="flex items-center gap-2.5">
                <span className="text-xl drop-shadow-[0_0_12px_rgba(56,189,248,0.7)]">
                  💙
                </span>
                <h2
                  id="memory-card-title"
                  className="text-lg font-medium tracking-wide text-cyan-100"
                >
                  {memory.title}
                </h2>
              </div>

              <motion.button
                type="button"
                onClick={onClose}
                whileHover={{ scale: 1.08 }}
                whileTap={{ scale: 0.94 }}
                aria-label="Close memory"
                className="flex h-8 w-8 cursor-pointer items-center justify-center rounded-full border border-cyan-300/25 bg-cyan-500/10 text-sm text-cyan-100 transition-colors hover:border-cyan-200/50 hover:bg-cyan-400/20 focus:outline-none focus-visible:ring-2 focus-visible:ring-cyan-300/60"
              >
                ✕
              </motion.button>
            </div>

            <p className="relative mt-3 text-sm leading-relaxed text-cyan-100/85">
              {memory.message}
            </p>
          </motion.article>
        </div>
      )}
    </AnimatePresence>
  )
}
