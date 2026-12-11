import { motion } from 'framer-motion'

interface AudioToggleButtonProps {
  isMuted: boolean
  onToggle: () => void
}

export function AudioToggleButton({ isMuted, onToggle }: AudioToggleButtonProps) {
  return (
    <motion.button
      type="button"
      data-audio-toggle="true"
      onClick={onToggle}
      initial={{ opacity: 0, y: -10 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.6, ease: 'easeOut' }}
      whileHover={{ scale: 1.06 }}
      whileTap={{ scale: 0.94 }}
      aria-label={isMuted ? 'Unmute audio' : 'Mute audio'}
      aria-pressed={!isMuted}
      title={isMuted ? 'Unmute audio' : 'Mute audio'}
      className="fixed top-4 right-4 z-40 flex h-11 w-11 cursor-pointer items-center justify-center rounded-full border border-cyan-300/25 bg-slate-950/45 text-cyan-100 shadow-[0_8px_30px_rgba(8,145,178,0.22)] backdrop-blur-md transition-colors hover:border-cyan-200/50 hover:bg-cyan-500/20 focus:outline-none focus-visible:ring-2 focus-visible:ring-cyan-300/60 sm:top-5 sm:right-5"
    >
      {isMuted ? (
        <svg
          xmlns="http://www.w3.org/2000/svg"
          viewBox="0 0 24 24"
          fill="none"
          stroke="currentColor"
          strokeWidth={1.8}
          strokeLinecap="round"
          strokeLinejoin="round"
          className="h-5 w-5 text-cyan-200/75"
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
          className="h-5 w-5 text-cyan-100"
          aria-hidden="true"
        >
          <path d="M11 5L6 9H2v6h4l5 4V5z" />
          <path d="M15.54 8.46a5 5 0 0 1 0 7.07" />
          <path d="M19.07 4.93a10 10 0 0 1 0 14.14" />
        </svg>
      )}
    </motion.button>
  )
}
