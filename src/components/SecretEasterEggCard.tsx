import { AnimatePresence, motion } from 'framer-motion'
import { useEffect, useMemo } from 'react'
import { SECRET_EASTER_EGG_CONFIG } from '../data/finale'

interface SecretEasterEggCardProps {
  isVisible: boolean
  onClose: () => void
}

/**
 * Hidden easter-egg modal revealed when clicking the central blue heart rapidly.
 */
export function SecretEasterEggCard({
  isVisible,
  onClose,
}: SecretEasterEggCardProps) {
  const paragraphs = useMemo(
    () =>
      SECRET_EASTER_EGG_CONFIG.message
        .trim()
        .split(/\n+/)
        .map((p) => p.trim())
        .filter(Boolean),
    [],
  )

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
      {isVisible && (
        <div className="fixed inset-0 z-40 flex items-center justify-center bg-slate-950/45 px-4 py-6 backdrop-blur-[3px]">
          <motion.div
            key="secret-easter-egg"
            initial={{ opacity: 0, scale: 0.9, y: 16, filter: 'blur(8px)' }}
            animate={{ opacity: 1, scale: 1, y: 0, filter: 'blur(0px)' }}
            exit={{ opacity: 0, scale: 0.94, y: 12, filter: 'blur(6px)' }}
            transition={{ duration: 0.45, ease: [0.22, 1, 0.36, 1] }}
            className="relative w-full max-w-xl rounded-3xl border border-cyan-200/35 bg-slate-950/75 p-5 text-cyan-50 shadow-[0_24px_80px_rgba(56,189,248,0.35)] backdrop-blur-xl sm:p-6"
            role="dialog"
            aria-modal="true"
            aria-labelledby="secret-egg-title"
          >
            <div
              aria-hidden="true"
              className="pointer-events-none absolute inset-0 rounded-3xl bg-gradient-to-br from-cyan-300/15 via-transparent to-sky-500/15"
            />

            <div className="relative flex items-start justify-between gap-3">
              <div className="min-w-0">
                <span className="inline-flex items-center gap-1.5 rounded-full border border-cyan-300/30 bg-cyan-400/10 px-2.5 py-0.5 text-[11px] font-medium tracking-wider text-cyan-200 uppercase">
                  <span aria-hidden="true">✨</span>
                  {SECRET_EASTER_EGG_CONFIG.badge}
                </span>
                <h2
                  id="secret-egg-title"
                  className="mt-1.5 whitespace-nowrap font-serif text-lg font-semibold tracking-wide text-cyan-100 sm:text-2xl"
                >
                  {SECRET_EASTER_EGG_CONFIG.title}
                </h2>
              </div>

              <motion.button
                type="button"
                onClick={onClose}
                whileHover={{ scale: 1.08 }}
                whileTap={{ scale: 0.94 }}
                aria-label="Close secret message"
                className="flex h-8 w-8 shrink-0 cursor-pointer items-center justify-center rounded-full border border-cyan-300/25 bg-cyan-500/10 text-sm text-cyan-100 transition-colors hover:border-cyan-200/50 hover:bg-cyan-400/20 focus:outline-none focus-visible:ring-2 focus-visible:ring-cyan-300/60"
              >
                ✕
              </motion.button>
            </div>

            <div
              style={{ fontFamily: "'Lora', Georgia, Cambria, serif" }}
              className="relative mt-3 max-h-[74vh] space-y-2 overflow-y-auto pr-1 text-[13.5px] leading-[1.55] text-cyan-50/92 [scrollbar-width:thin] [scrollbar-color:rgba(103,232,249,0.28)_transparent] sm:text-[15px] sm:leading-relaxed"
            >
              {paragraphs.map((paragraph, idx) => {
                const isSignOff = idx === paragraphs.length - 1
                const isHighlightedBirthday = idx === paragraphs.length - 2

                return (
                  <p
                    key={idx}
                    className={
                      isSignOff
                        ? 'pt-0.5 font-medium italic text-cyan-200'
                        : isHighlightedBirthday
                          ? 'rounded-xl border border-cyan-300/35 bg-gradient-to-r from-cyan-400/18 via-sky-400/12 to-cyan-300/10 px-3 py-2 font-semibold text-white shadow-[0_0_24px_rgba(56,189,248,0.2)]'
                          : undefined
                    }
                  >
                    {paragraph}
                  </p>
                )
              })}
            </div>
          </motion.div>
        </div>
      )}
    </AnimatePresence>
  )
}
