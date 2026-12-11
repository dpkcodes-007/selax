import { AnimatePresence, motion } from 'framer-motion'
import { useEffect, useState } from 'react'
import type { OdysseyMemory } from '../data/memories'

interface OdysseyMemoryCardProps {
  memory: OdysseyMemory | null
  isVisible: boolean
  onClose: () => void
}

const CARD_PARTICLES = [
  { id: 1, style: { top: '-10px', left: '14%' }, size: 6, delay: 0, duration: 3.2 },
  { id: 2, style: { top: '18%', right: '-10px' }, size: 5, delay: 0.6, duration: 3.8 },
  { id: 3, style: { bottom: '22%', left: '-10px' }, size: 7, delay: 1.1, duration: 3.5 },
  { id: 4, style: { bottom: '-9px', right: '18%' }, size: 5, delay: 0.4, duration: 4.1 },
  { id: 5, style: { top: '-8px', right: '26%' }, size: 4, delay: 1.5, duration: 3.0 },
  { id: 6, style: { bottom: '-8px', left: '28%' }, size: 4, delay: 0.9, duration: 3.6 },
]

/**
 * Floating glassmorphism memory card with subtle surrounding blue particles,
 * title, personal message, optional photo / placeholder frame, and close control.
 */
export function OdysseyMemoryCard({
  memory,
  isVisible,
  onClose,
}: OdysseyMemoryCardProps) {
  const [failedImageSrc, setFailedImageSrc] = useState<string | null>(null)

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

  const imageSrc = memory?.image?.trim()
  const showImage = Boolean(imageSrc && failedImageSrc !== imageSrc)

  return (
    <AnimatePresence>
      {isVisible && memory && (
        <div className="pointer-events-none fixed inset-x-0 bottom-5 z-30 flex justify-center px-4 sm:bottom-10">
          <motion.article
            key={memory.id}
            initial={{ opacity: 0, y: 28, scale: 0.93, filter: 'blur(10px)' }}
            animate={{ opacity: 1, y: 0, scale: 1, filter: 'blur(0px)' }}
            exit={{ opacity: 0, y: 20, scale: 0.95, filter: 'blur(8px)' }}
            transition={{ duration: 0.5, ease: [0.22, 1, 0.36, 1] }}
            className="pointer-events-auto relative w-full max-w-md rounded-3xl border border-cyan-200/30 bg-slate-950/45 p-5 text-cyan-50 shadow-[0_24px_80px_rgba(14,165,233,0.32)] backdrop-blur-2xl sm:p-6"
            role="dialog"
            aria-modal="false"
            aria-labelledby="odyssey-memory-title"
          >
            {/* Subtle glowing blue particles floating around the card */}
            {CARD_PARTICLES.map((p) => (
              <motion.span
                key={p.id}
                aria-hidden="true"
                className="pointer-events-none absolute rounded-full bg-cyan-300 shadow-[0_0_12px_rgba(103,232,249,0.95)]"
                style={{
                  ...p.style,
                  width: `${p.size}px`,
                  height: `${p.size}px`,
                }}
                animate={{
                  y: [0, -10, 0],
                  opacity: [0.3, 0.95, 0.3],
                  scale: [0.85, 1.25, 0.85],
                }}
                transition={{
                  duration: p.duration,
                  delay: p.delay,
                  repeat: Infinity,
                  ease: 'easeInOut',
                }}
              />
            ))}

            {/* Inner soft glass highlight */}
            <div
              aria-hidden="true"
              className="pointer-events-none absolute inset-0 rounded-3xl bg-gradient-to-br from-cyan-300/14 via-transparent to-blue-500/12"
            />

            <div className="relative max-h-[62vh] overflow-y-auto pr-0.5">
              {/* Header: title & close button */}
              <div className="flex items-start justify-between gap-3">
                <div className="flex items-center gap-2.5">
                  <span
                    className="text-xl drop-shadow-[0_0_12px_rgba(56,189,248,0.75)]"
                    aria-hidden="true"
                  >
                    💙
                  </span>
                  <h2
                    id="odyssey-memory-title"
                    className="font-serif text-lg font-semibold tracking-wide text-sky-50 sm:text-xl"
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
                  className="flex h-8 w-8 shrink-0 cursor-pointer items-center justify-center rounded-full border border-cyan-300/30 bg-cyan-500/10 text-sm text-cyan-100 transition-colors hover:border-cyan-200/60 hover:bg-cyan-400/25 focus:outline-none focus-visible:ring-2 focus-visible:ring-cyan-300/70"
                >
                  ✕
                </motion.button>
              </div>

              {/* Optional memory photo or clean placeholder frame */}
              <div className="mt-4 overflow-hidden rounded-2xl border border-cyan-300/20 bg-slate-900/45">
                {showImage ? (
                  <img
                    src={imageSrc}
                    alt={memory.title}
                    onError={() => setFailedImageSrc(imageSrc ?? null)}
                    className="h-36 w-full object-cover sm:h-40"
                  />
                ) : (
                  <div className="flex h-28 flex-col items-center justify-center gap-1.5 px-4 text-center sm:h-32">
                    <svg
                      xmlns="http://www.w3.org/2000/svg"
                      viewBox="0 0 24 24"
                      fill="none"
                      stroke="currentColor"
                      strokeWidth={1.5}
                      strokeLinecap="round"
                      strokeLinejoin="round"
                      className="h-6 w-6 text-cyan-300/65"
                      aria-hidden="true"
                    >
                      <rect x="3" y="5" width="18" height="14" rx="3" />
                      <circle cx="8.5" cy="10.5" r="1.5" />
                      <path d="m21 16-5-5-4 4-2-2-7 6" />
                    </svg>
                    <span className="text-xs font-medium tracking-wider text-cyan-200/65">
                      Optional Photo Placeholder
                    </span>
                  </div>
                )}
              </div>

              {/* Memory message */}
              <p className="mt-4 text-sm leading-relaxed text-cyan-100/90 sm:text-base">
                {memory.message}
              </p>

              {/* Return button for clear mobile & desktop navigation */}
              <div className="mt-5 flex justify-end">
                <motion.button
                  type="button"
                  onClick={onClose}
                  whileHover={{ scale: 1.03 }}
                  whileTap={{ scale: 0.97 }}
                  className="cursor-pointer rounded-full border border-cyan-300/30 bg-cyan-500/15 px-4 py-1.5 text-xs font-medium tracking-wide text-cyan-100 transition-colors hover:border-cyan-200/55 hover:bg-cyan-400/25 focus:outline-none focus-visible:ring-2 focus-visible:ring-cyan-300/70 sm:text-sm"
                >
                  Return to Blue Heart
                </motion.button>
              </div>
            </div>
          </motion.article>
        </div>
      )}
    </AnimatePresence>
  )
}
