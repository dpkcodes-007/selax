import { motion } from 'framer-motion'
import { useCallback, useState } from 'react'
import { audioManager } from '../audio/audioManager'
import { PhotoLightbox } from '../components/PhotoLightbox'
import { GALLERY_PHOTOS } from '../data/photos'

interface PhotoGalleryScreenProps {
  onBackToCake: () => void
  onContinueNext: () => void
}

const AMBIENT_BLUE_HEARTS = [
  { id: 1, left: '6%', top: '20%', delay: 0.2, duration: 7.5 },
  { id: 2, left: '92%', top: '26%', delay: 1.4, duration: 8.2 },
  { id: 3, left: '8%', top: '74%', delay: 2.3, duration: 8.8 },
  { id: 4, left: '90%', top: '78%', delay: 0.9, duration: 7.9 },
]

/**
 * Personal Photo Gallery screen continuing SELAX's birthday journey over the
 * Switzerland + Northern Lights backdrop. Photos are framed in soft glassmorphism
 * without cropping or distortion, with full-screen lightbox & swipe navigation.
 */
export function PhotoGalleryScreen({
  onBackToCake,
  onContinueNext,
}: PhotoGalleryScreenProps) {
  const [activeIndex, setActiveIndex] = useState<number | null>(null)
  const [direction, setDirection] = useState(1)
  const [failedIds, setFailedIds] = useState<Record<string, boolean>>({})

  const handleImageError = useCallback((id: string) => {
    setFailedIds((prev) => (prev[id] ? prev : { ...prev, [id]: true }))
  }, [])

  const handleOpenPhoto = (index: number) => {
    audioManager.playSfx('galleryInteract')
    setDirection(1)
    setActiveIndex(index)
  }

  const handlePrev = useCallback(() => {
    audioManager.playSfx('galleryInteract')
    setDirection(-1)
    setActiveIndex((prev) =>
      prev === null ? null : (prev - 1 + GALLERY_PHOTOS.length) % GALLERY_PHOTOS.length,
    )
  }, [])

  const handleNext = useCallback(() => {
    audioManager.playSfx('galleryInteract')
    setDirection(1)
    setActiveIndex((prev) =>
      prev === null ? null : (prev + 1) % GALLERY_PHOTOS.length,
    )
  }, [])

  const handleCloseLightbox = useCallback(() => {
    setActiveIndex(null)
  }, [])

  return (
    <motion.div
      initial={{ opacity: 0 }}
      animate={{ opacity: 1 }}
      exit={{ opacity: 0 }}
      transition={{ duration: 0.75, ease: 'easeInOut' }}
      className="relative z-20 h-dvh w-screen overflow-x-hidden overflow-y-auto px-4 pt-20 pb-24 sm:px-8 sm:pt-24 sm:pb-24"
      aria-label="Personal Photo Gallery"
    >
      {/* Subtle ambient floating blue hearts around the gallery */}
      <div className="pointer-events-none fixed inset-0 overflow-hidden" aria-hidden="true">
        {AMBIENT_BLUE_HEARTS.map((h) => (
          <motion.span
            key={h.id}
            className="absolute text-sm opacity-40 drop-shadow-[0_0_12px_rgba(56,189,248,0.65)] sm:text-base"
            style={{ left: h.left, top: h.top }}
            animate={{ y: [0, -18, 0], opacity: [0.22, 0.52, 0.22] }}
            transition={{
              duration: h.duration,
              delay: h.delay,
              repeat: Infinity,
              ease: 'easeInOut',
            }}
          >
            💙
          </motion.span>
        ))}
      </div>

      {/* Top-left back navigation (leaves top-right clear for AudioControls) */}
      <motion.button
        type="button"
        onClick={onBackToCake}
        whileHover={{ scale: 1.04 }}
        whileTap={{ scale: 0.96 }}
        className="fixed top-4 left-4 z-30 cursor-pointer rounded-full border border-cyan-300/25 bg-slate-950/50 px-3.5 py-2 text-xs font-medium tracking-wide text-cyan-100/90 backdrop-blur-md transition-colors hover:border-cyan-200/55 hover:bg-cyan-500/20 focus:outline-none focus-visible:ring-2 focus-visible:ring-cyan-300/60 sm:top-5 sm:left-5 sm:text-sm"
      >
        ← Back to Cake
      </motion.button>

      {/* Minimal Header */}
      <motion.header
        initial={{ opacity: 0, y: 14 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.65, ease: [0.22, 1, 0.36, 1] }}
        className="relative mx-auto max-w-2xl text-center"
      >
        <h1 className="font-serif text-2xl font-semibold tracking-wide text-sky-50 drop-shadow-[0_0_20px_rgba(56,189,248,0.4)] sm:text-4xl">
          Cherished Moments 💙
        </h1>
        <p className="mt-2 text-xs tracking-wide text-cyan-100/75 sm:text-sm">
          Tap any frame to view full screen and swipe through your memories.
        </p>
      </motion.header>

      {/* Responsive Photo Frames Grid */}
      <div className="relative mx-auto mt-8 grid max-w-6xl grid-cols-1 gap-5 sm:mt-10 sm:grid-cols-2 sm:gap-6 lg:grid-cols-3">
        {GALLERY_PHOTOS.map((photo, index) => {
          const hasFailed = Boolean(failedIds[photo.id])

          return (
            <motion.button
              key={photo.id}
              type="button"
              onClick={() => handleOpenPhoto(index)}
              initial={{ opacity: 0, y: 24, scale: 0.96 }}
              animate={{
                opacity: 1,
                y: [0, -4, 0],
                scale: 1,
              }}
              transition={{
                opacity: { duration: 0.55, delay: index * 0.08 },
                scale: { duration: 0.55, delay: index * 0.08 },
                y: {
                  duration: 4.5 + (index % 3) * 0.8,
                  delay: index * 0.3,
                  repeat: Infinity,
                  ease: 'easeInOut',
                },
              }}
              whileHover={{ y: -6, scale: 1.015 }}
              whileTap={{ scale: 0.985 }}
              className="group relative flex cursor-pointer flex-col overflow-hidden rounded-3xl border border-cyan-200/25 bg-slate-950/35 p-3 text-left shadow-[0_18px_55px_rgba(14,165,233,0.18)] backdrop-blur-xl transition-all duration-300 hover:border-cyan-200/55 hover:shadow-[0_22px_70px_rgba(56,189,248,0.32)] focus:outline-none focus-visible:ring-2 focus-visible:ring-cyan-300/70 sm:p-3.5"
              aria-label={`Open ${photo.memoryTitle ?? `Photo ${index + 1}`}`}
            >
              {/* Soft diagonal light reflection on hover */}
              <span
                aria-hidden="true"
                className="pointer-events-none absolute -inset-full rotate-25 bg-gradient-to-r from-transparent via-cyan-200/10 to-transparent opacity-0 transition-opacity duration-500 group-hover:opacity-100"
              />

              <div className="relative flex aspect-[4/3] w-full items-center justify-center overflow-hidden rounded-2xl border border-cyan-300/15 bg-slate-900/55">
                {hasFailed ? (
                  <div className="flex h-full w-full flex-col items-center justify-center gap-1.5 px-4 text-center">
                    <span className="text-2xl" aria-hidden="true">
                      💙
                    </span>
                    <span className="text-xs font-medium text-cyan-100/85">
                      Photo Placeholder
                    </span>
                    <span className="text-[11px] text-cyan-200/60">
                      Add photo to public/photos/
                    </span>
                  </div>
                ) : (
                  <img
                    src={photo.src}
                    alt={photo.memoryTitle ?? `Photo ${index + 1}`}
                    loading="lazy"
                    onError={() => handleImageError(photo.id)}
                    style={{ objectPosition: photo.objectPosition ?? 'center' }}
                    className="h-full w-full object-cover transition-transform duration-500 group-hover:scale-[1.03]"
                  />
                )}
              </div>

              {(photo.memoryTitle || photo.date || photo.caption) && (
                <div className="relative mt-3 px-1">
                  <div className="flex items-center justify-between gap-2">
                    {photo.memoryTitle && (
                      <h2 className="font-serif text-base font-semibold tracking-wide text-sky-50">
                        {photo.memoryTitle}
                      </h2>
                    )}
                    {photo.date && (
                      <span className="shrink-0 text-[11px] text-cyan-200/70">
                        {photo.date}
                      </span>
                    )}
                  </div>
                  {photo.caption && (
                    <p className="mt-1 line-clamp-2 text-xs leading-relaxed text-cyan-100/75">
                      {photo.caption}
                    </p>
                  )}
                </div>
              )}
            </motion.button>
          )
        })}
      </div>

      <PhotoLightbox
        photos={GALLERY_PHOTOS}
        activeIndex={activeIndex}
        direction={direction}
        failedIds={failedIds}
        onImageError={handleImageError}
        onClose={handleCloseLightbox}
        onPrev={handlePrev}
        onNext={handleNext}
      />

      {/* Bottom centered CTA */}
      {activeIndex === null && (
        <div className="pointer-events-none fixed inset-x-0 bottom-5 z-30 flex justify-center px-4 sm:bottom-7">
          <motion.button
            type="button"
            onClick={onContinueNext}
            whileHover={{ scale: 1.04 }}
            whileTap={{ scale: 0.96 }}
            className="pointer-events-auto cursor-pointer rounded-full bg-gradient-to-r from-sky-400 via-cyan-300 to-blue-400 px-6 py-2.5 text-xs font-semibold tracking-wide text-slate-950 shadow-[0_10px_30px_rgba(56,189,248,0.4)] transition-shadow hover:shadow-[0_12px_38px_rgba(103,232,249,0.6)] focus:outline-none focus-visible:ring-2 focus-visible:ring-cyan-200/80 sm:text-sm"
          >
            Continue Experience →
          </motion.button>
        </div>
      )}
    </motion.div>
  )
}
