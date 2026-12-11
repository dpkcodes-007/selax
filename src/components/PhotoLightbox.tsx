import { AnimatePresence, motion, type PanInfo } from 'framer-motion'
import { useEffect } from 'react'
import type { GalleryPhoto } from '../data/photos'

interface PhotoLightboxProps {
  photos: GalleryPhoto[]
  activeIndex: number | null
  direction: number
  failedIds: Record<string, boolean>
  onImageError: (id: string) => void
  onClose: () => void
  onPrev: () => void
  onNext: () => void
}

const SWIPE_DISTANCE_PX = 50
const SWIPE_VELOCITY = 300

const slideVariants = {
  enter: (dir: number) => ({
    opacity: 0,
    x: dir >= 0 ? 48 : -48,
    scale: 0.96,
  }),
  center: {
    opacity: 1,
    x: 0,
    scale: 1,
  },
  exit: (dir: number) => ({
    opacity: 0,
    x: dir >= 0 ? -48 : 48,
    scale: 0.96,
  }),
}

/**
 * Full-screen photo lightbox supporting uncropped image viewing,
 * next/previous buttons, keyboard navigation, and mobile swipe gestures.
 */
export function PhotoLightbox({
  photos,
  activeIndex,
  direction,
  failedIds,
  onImageError,
  onClose,
  onPrev,
  onNext,
}: PhotoLightboxProps) {
  const isOpen = activeIndex !== null && activeIndex >= 0 && activeIndex < photos.length
  const photo = isOpen ? photos[activeIndex] : null

  useEffect(() => {
    if (!isOpen) return

    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        onClose()
      } else if (e.key === 'ArrowLeft') {
        onPrev()
      } else if (e.key === 'ArrowRight') {
        onNext()
      }
    }

    window.addEventListener('keydown', handleKeyDown)
    return () => window.removeEventListener('keydown', handleKeyDown)
  }, [isOpen, onClose, onNext, onPrev])

  const handleDragEnd = (
    _event: MouseEvent | TouchEvent | PointerEvent,
    info: PanInfo,
  ) => {
    if (info.offset.x < -SWIPE_DISTANCE_PX || info.velocity.x < -SWIPE_VELOCITY) {
      onNext()
    } else if (info.offset.x > SWIPE_DISTANCE_PX || info.velocity.x > SWIPE_VELOCITY) {
      onPrev()
    }
  }

  return (
    <AnimatePresence>
      {isOpen && photo && activeIndex !== null && (
        <motion.div
          key="photo-lightbox"
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          transition={{ duration: 0.3, ease: 'easeInOut' }}
          onClick={onClose}
          className="fixed inset-0 z-50 flex flex-col items-center justify-center bg-slate-950/85 px-3 py-5 backdrop-blur-2xl sm:px-8"
          role="dialog"
          aria-modal="true"
          aria-label={photo.memoryTitle ?? `Photo ${activeIndex + 1}`}
        >
          {/* Top bar: counter & close */}
          <div
            onClick={(e) => e.stopPropagation()}
            className="mb-3 flex w-full max-w-4xl items-center justify-between px-1"
          >
            <span className="rounded-full border border-cyan-300/25 bg-slate-900/60 px-3.5 py-1 text-xs font-medium tracking-wider text-cyan-100/85 tabular-nums">
              {activeIndex + 1} / {photos.length}
            </span>

            <motion.button
              type="button"
              onClick={onClose}
              whileHover={{ scale: 1.08 }}
              whileTap={{ scale: 0.94 }}
              aria-label="Close photo viewer"
              className="flex h-11 w-11 cursor-pointer items-center justify-center rounded-full border border-cyan-300/30 bg-slate-900/70 text-base text-cyan-100 transition-colors hover:border-cyan-200/60 hover:bg-cyan-500/25 focus:outline-none focus-visible:ring-2 focus-visible:ring-cyan-300/70"
            >
              ✕
            </motion.button>
          </div>

          {/* Center viewer with prev/next arrows & swipeable image */}
          <div
            onClick={(e) => e.stopPropagation()}
            className="relative flex w-full max-w-5xl flex-1 items-center justify-center gap-2 sm:gap-5"
          >
            <motion.button
              type="button"
              onClick={onPrev}
              whileHover={{ scale: 1.08 }}
              whileTap={{ scale: 0.92 }}
              aria-label="Previous photo"
              className="z-10 flex h-11 w-11 shrink-0 cursor-pointer items-center justify-center rounded-full border border-cyan-300/30 bg-slate-900/70 text-xl text-cyan-100 shadow-[0_8px_24px_rgba(14,165,233,0.22)] transition-colors hover:border-cyan-200/60 hover:bg-cyan-500/25 focus:outline-none focus-visible:ring-2 focus-visible:ring-cyan-300/70 sm:h-12 sm:w-12"
            >
              ‹
            </motion.button>

            <div className="relative flex max-h-[72vh] w-full max-w-3xl items-center justify-center overflow-hidden rounded-3xl border border-cyan-200/25 bg-slate-950/60 p-2.5 shadow-[0_24px_90px_rgba(14,165,233,0.28)] sm:p-4">
              <AnimatePresence mode="wait" custom={direction}>
                <motion.div
                  key={photo.id}
                  custom={direction}
                  variants={slideVariants}
                  initial="enter"
                  animate="center"
                  exit="exit"
                  transition={{ duration: 0.32, ease: [0.22, 1, 0.36, 1] }}
                  drag="x"
                  dragConstraints={{ left: 0, right: 0 }}
                  dragElastic={0.22}
                  onDragEnd={handleDragEnd}
                  className="flex w-full cursor-grab flex-col items-center active:cursor-grabbing"
                >
                  {failedIds[photo.id] ? (
                    <div className="flex h-64 w-full flex-col items-center justify-center gap-2 rounded-2xl border border-cyan-300/20 bg-slate-900/60 px-6 text-center sm:h-80">
                      <span className="text-3xl" aria-hidden="true">
                        💙
                      </span>
                      <p className="text-sm font-medium text-cyan-100">
                        Photo Unavailable
                      </p>
                      <p className="text-xs text-cyan-200/70">
                        Place your image file at <code className="text-cyan-200">{photo.src}</code>
                      </p>
                    </div>
                  ) : (
                    <img
                      src={photo.src}
                      alt={photo.memoryTitle ?? `Photo ${activeIndex + 1}`}
                      onError={() => onImageError(photo.id)}
                      draggable={false}
                      className="max-h-[60vh] w-auto max-w-full rounded-2xl object-contain select-none"
                    />
                  )}
                </motion.div>
              </AnimatePresence>
            </div>

            <motion.button
              type="button"
              onClick={onNext}
              whileHover={{ scale: 1.08 }}
              whileTap={{ scale: 0.92 }}
              aria-label="Next photo"
              className="z-10 flex h-11 w-11 shrink-0 cursor-pointer items-center justify-center rounded-full border border-cyan-300/30 bg-slate-900/70 text-xl text-cyan-100 shadow-[0_8px_24px_rgba(14,165,233,0.22)] transition-colors hover:border-cyan-200/60 hover:bg-cyan-500/25 focus:outline-none focus-visible:ring-2 focus-visible:ring-cyan-300/70 sm:h-12 sm:w-12"
            >
              ›
            </motion.button>
          </div>

          {/* Caption & metadata */}
          {(photo.memoryTitle || photo.date || photo.caption) && (
            <div
              onClick={(e) => e.stopPropagation()}
              className="mt-3 max-w-xl rounded-2xl border border-cyan-200/20 bg-slate-950/60 px-5 py-3 text-center backdrop-blur-xl"
            >
              {(photo.memoryTitle || photo.date) && (
                <div className="flex flex-wrap items-center justify-center gap-2">
                  {photo.memoryTitle && (
                    <h3 className="font-serif text-base font-semibold text-sky-50 sm:text-lg">
                      {photo.memoryTitle}
                    </h3>
                  )}
                  {photo.date && (
                    <span className="rounded-full border border-cyan-300/25 bg-cyan-500/10 px-2.5 py-0.5 text-[11px] text-cyan-200/80">
                      {photo.date}
                    </span>
                  )}
                </div>
              )}
              {photo.caption && (
                <p className="mt-1 text-xs leading-relaxed text-cyan-100/85 sm:text-sm">
                  {photo.caption}
                </p>
              )}
            </div>
          )}
        </motion.div>
      )}
    </AnimatePresence>
  )
}
