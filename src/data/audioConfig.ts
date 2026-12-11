export type SfxId =
  | 'loginUnlock'
  | 'heartSelect'
  | 'memoryCardOpen'
  | 'balloonBlast'
  | 'phraseReveal'
  | 'cakeAppear'
  | 'candleBlow'
  | 'candleExtinguish'
  | 'cakeCut'
  | 'galleryInteract'
  | 'envelopeOpen'
  | 'finaleTransform'
  | 'finaleConfetti'
  | 'cameraWhoosh'

export interface AudioTrackConfig {
  /**
   * Optional path relative to public/ (e.g. '/audio/background-music.mp3').
   * Leave empty ('') to use the built-in soft synthesized Howler audio.
   */
  src: string
  /** Placeholder path reference showing where to place your custom audio file */
  placeholderPath: string
  /** Track volume from 0.0 to 1.0 */
  volume: number
}

export interface CentralAudioConfig {
  defaultMasterVolume: number
  backgroundMusic: AudioTrackConfig & {
    fadeInMs: number
    fadeOutMs: number
  }
  sfx: Record<SfxId, AudioTrackConfig>
}

/**
 * Central Audio Configuration for SELAX: The Blue Heart Odyssey.
 * Place your custom audio files in public/audio/ and set each `src` field below.
 * When `src` is empty or a file is missing, built-in soft synthesized sounds
 * play automatically without errors.
 */
export const AUDIO_CONFIG: CentralAudioConfig = {
  defaultMasterVolume: 0.85,
  backgroundMusic: {
    src: '/audio/background-music.mpeg',
    placeholderPath: '/audio/background-music.mpeg',
    volume: 0.45,
    fadeInMs: 1800,
    fadeOutMs: 600,
  },
  sfx: {
    loginUnlock: {
      src: '',
      placeholderPath: '/audio/sfx-login-unlock.mp3',
      volume: 0.3,
    },
    heartSelect: {
      src: '',
      placeholderPath: '/audio/sfx-heart-select.mp3',
      volume: 0.28,
    },
    memoryCardOpen: {
      src: '',
      placeholderPath: '/audio/sfx-memory-open.mp3',
      volume: 0.24,
    },
    balloonBlast: {
      src: '',
      placeholderPath: '/audio/sfx-balloon-blast.mp3',
      volume: 0.32,
    },
    phraseReveal: {
      src: '',
      placeholderPath: '/audio/sfx-phrase-reveal.mp3',
      volume: 0.16,
    },
    cakeAppear: {
      src: '',
      placeholderPath: '/audio/sfx-cake-appear.mp3',
      volume: 0.25,
    },
    candleBlow: {
      src: '',
      placeholderPath: '/audio/sfx-candle-blow.mp3',
      volume: 0.28,
    },
    candleExtinguish: {
      src: '',
      placeholderPath: '/audio/sfx-candle-extinguish.mp3',
      volume: 0.24,
    },
    cakeCut: {
      src: '',
      placeholderPath: '/audio/sfx-cake-cut.mp3',
      volume: 0.3,
    },
    galleryInteract: {
      src: '',
      placeholderPath: '/audio/sfx-gallery-tap.mp3',
      volume: 0.2,
    },
    envelopeOpen: {
      src: '',
      placeholderPath: '/audio/sfx-envelope-open.mp3',
      volume: 0.28,
    },
    finaleTransform: {
      src: '',
      placeholderPath: '/audio/sfx-finale-transform.mp3',
      volume: 0.34,
    },
    finaleConfetti: {
      src: '',
      placeholderPath: '/audio/sfx-finale-confetti.mp3',
      volume: 0.24,
    },
    cameraWhoosh: {
      src: '',
      placeholderPath: '/audio/sfx-camera-whoosh.mp3',
      volume: 0.16,
    },
  },
}
