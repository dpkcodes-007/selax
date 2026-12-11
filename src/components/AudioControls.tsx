import { AnimatePresence, motion } from 'framer-motion'
import { useEffect, useRef, useState } from 'react'
import { audioManager, type AudioStateSnapshot } from '../audio/audioManager'

/**
 * Minimal blue glassmorphism audio control pill in the top-right corner.
 * Provides one-tap Mute/Unmute plus an expandable panel for Music On/Off
 * and Master Volume adjustment across desktop and mobile.
 */
export function AudioControls() {
  const [audioState, setAudioState] = useState<AudioStateSnapshot>(() =>
    audioManager.getState(),
  )
  const [isExpanded, setIsExpanded] = useState(false)
  const containerRef = useRef<HTMLDivElement>(null)

  useEffect(() => {
    return audioManager.subscribe(setAudioState)
  }, [])

  // Close expanded drawer on outside pointer down or Escape
  useEffect(() => {
    if (!isExpanded) return

    const handlePointerDown = (e: PointerEvent) => {
      if (
        containerRef.current &&
        e.target instanceof Node &&
        !containerRef.current.contains(e.target)
      ) {
        setIsExpanded(false)
      }
    }

    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        setIsExpanded(false)
      }
    }

    window.addEventListener('pointerdown', handlePointerDown)
    window.addEventListener('keydown', handleKeyDown)
    return () => {
      window.removeEventListener('pointerdown', handlePointerDown)
      window.removeEventListener('keydown', handleKeyDown)
    }
  }, [isExpanded])

  const volumePercent = Math.round(audioState.masterVolume * 100)
  const statusText = audioState.isMuted
    ? 'Muted'
    : !audioState.hasInteracted
      ? 'Open letter to play'
      : audioState.isMusicEnabled
        ? `Music On · ${volumePercent}%`
        : `SFX Only · ${volumePercent}%`

  return (
    <div
      ref={containerRef}
      data-audio-toggle="true"
      className="fixed top-4 right-4 z-40 flex flex-col items-end gap-2 sm:top-5 sm:right-5"
    >
      {/* Compact corner pill */}
      <motion.div
        initial={{ opacity: 0, y: -10 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.6, ease: 'easeOut' }}
        className="flex items-center gap-1 rounded-full border border-cyan-300/25 bg-slate-950/50 p-1 shadow-[0_8px_30px_rgba(8,145,178,0.24)] backdrop-blur-xl"
      >
        <motion.button
          type="button"
          onClick={() => audioManager.toggleMuted()}
          whileHover={{ scale: 1.05 }}
          whileTap={{ scale: 0.94 }}
          aria-label={audioState.isMuted ? 'Unmute audio' : 'Mute audio'}
          aria-pressed={!audioState.isMuted}
          title={audioState.isMuted ? 'Unmute audio' : 'Mute audio'}
          className="relative flex h-9 w-9 cursor-pointer items-center justify-center rounded-full text-cyan-100 transition-colors hover:bg-cyan-500/20 focus:outline-none focus-visible:ring-2 focus-visible:ring-cyan-300/60"
        >
          {/* Active audio indicator dot */}
          {!audioState.isMuted && audioState.isMusicPlaying && (
            <span
              aria-hidden="true"
              className="absolute top-1.5 right-1.5 h-1.5 w-1.5 rounded-full bg-cyan-300 shadow-[0_0_8px_rgba(103,232,249,0.95)]"
            />
          )}

          {audioState.isMuted ? (
            <svg
              xmlns="http://www.w3.org/2000/svg"
              viewBox="0 0 24 24"
              fill="none"
              stroke="currentColor"
              strokeWidth={1.8}
              strokeLinecap="round"
              strokeLinejoin="round"
              className="h-4 w-4 text-cyan-200/75"
              aria-hidden="true"
            >
              <path d="M11 5L6 9H2v6h4l5 4V5z" />
              <line x1="22" y1="9" x2="16" y2="15" />
              <line x1="16" y1="9" x2="22" y2="15" />
            </svg>
          ) : (
            <svg
              xmlns="http://www.w3.org/2000/svg"
              viewBox="0 0 24 24"
              fill="none"
              stroke="currentColor"
              strokeWidth={1.8}
              strokeLinecap="round"
              strokeLinejoin="round"
              className="h-4 w-4 text-cyan-100"
              aria-hidden="true"
            >
              <path d="M11 5L6 9H2v6h4l5 4V5z" />
              <path d="M15.54 8.46a5 5 0 0 1 0 7.07" />
              <path d="M19.07 4.93a10 10 0 0 1 0 14.14" />
            </svg>
          )}
        </motion.button>

        <motion.button
          type="button"
          onClick={() => setIsExpanded((v) => !v)}
          whileHover={{ scale: 1.05 }}
          whileTap={{ scale: 0.94 }}
          aria-label="Audio settings"
          aria-expanded={isExpanded}
          title="Audio settings"
          className="flex h-9 w-8 cursor-pointer items-center justify-center rounded-full text-cyan-200/85 transition-colors hover:bg-cyan-500/20 focus:outline-none focus-visible:ring-2 focus-visible:ring-cyan-300/60"
        >
          <svg
            xmlns="http://www.w3.org/2000/svg"
            viewBox="0 0 24 24"
            fill="none"
            stroke="currentColor"
            strokeWidth={1.8}
            strokeLinecap="round"
            strokeLinejoin="round"
            className={`h-4 w-4 transition-transform duration-200 ${isExpanded ? 'rotate-180' : ''}`}
            aria-hidden="true"
          >
            <polyline points="6 9 12 15 18 9" />
          </svg>
        </motion.button>
      </motion.div>

      {/* Expandable Glassmorphism Audio Drawer */}
      <AnimatePresence>
        {isExpanded && (
          <motion.div
            key="audio-drawer"
            initial={{ opacity: 0, y: -8, scale: 0.95 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            exit={{ opacity: 0, y: -8, scale: 0.95 }}
            transition={{ duration: 0.22, ease: 'easeOut' }}
            className="w-60 rounded-2xl border border-cyan-300/25 bg-slate-950/75 p-4 text-cyan-50 shadow-[0_18px_55px_rgba(14,165,233,0.3)] backdrop-blur-2xl"
            role="region"
            aria-label="Audio controls"
          >
            <div className="flex items-center justify-between gap-2">
              <span className="text-xs font-semibold tracking-wider text-cyan-200/85 uppercase">
                Audio
              </span>
              <span className="text-[11px] font-medium text-cyan-300/80">
                {statusText}
              </span>
            </div>

            {/* Music On / Off toggle */}
            <div className="mt-3 flex items-center justify-between gap-3">
              <span className="text-xs text-cyan-100/90">Background Music</span>
              <button
                type="button"
                onClick={() => audioManager.toggleMusicEnabled()}
                aria-pressed={audioState.isMusicEnabled}
                className={`cursor-pointer rounded-full border px-3 py-1 text-[11px] font-medium transition-colors focus:outline-none focus-visible:ring-2 focus-visible:ring-cyan-300/60 ${
                  audioState.isMusicEnabled
                    ? 'border-cyan-300/45 bg-cyan-500/25 text-cyan-100'
                    : 'border-slate-600/60 bg-slate-800/60 text-slate-300'
                }`}
              >
                {audioState.isMusicEnabled ? 'Music On' : 'Music Off'}
              </button>
            </div>

            {/* Master Volume slider */}
            <div className="mt-3.5 space-y-1.5">
              <div className="flex items-center justify-between text-xs text-cyan-100/90">
                <label htmlFor="odyssey-master-volume">Volume</label>
                <span className="tabular-nums text-cyan-200/85">
                  {volumePercent}%
                </span>
              </div>
              <input
                id="odyssey-master-volume"
                type="range"
                min={0}
                max={100}
                value={volumePercent}
                aria-label="Audio volume"
                onChange={(e) =>
                  audioManager.setMasterVolume(Number(e.target.value) / 100)
                }
                className="h-1.5 w-full cursor-pointer accent-cyan-400"
              />
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  )
}
