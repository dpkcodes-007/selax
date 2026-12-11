import { audioManager } from './audioManager'

let sharedContext: AudioContext | null = null

function tone(frequency: number, duration: number, volume = 0.12) {
  if (typeof window === 'undefined') return
  try {
    sharedContext ??= new AudioContext()
    const context = sharedContext
    const oscillator = context.createOscillator()
    const gain = context.createGain()
    const now = context.currentTime
    oscillator.type = 'sine'
    oscillator.frequency.setValueAtTime(frequency, now)
    gain.gain.setValueAtTime(volume * audioManager.getState().masterVolume, now)
    gain.gain.exponentialRampToValueAtTime(0.001, now + duration)
    oscillator.connect(gain)
    gain.connect(context.destination)
    oscillator.start(now)
    oscillator.stop(now + duration)
  } catch {
    // Audio is enhancement-only.
  }
}

export function playHeartChime() {
  tone(660, 0.24, 0.11)
  window.setTimeout(() => tone(880, 0.28, 0.08), 90)
}

export function playFinaleSwell() {
  tone(330, 0.5, 0.1)
  window.setTimeout(() => tone(520, 0.52, 0.09), 180)
  window.setTimeout(() => tone(780, 0.65, 0.08), 350)
}

export function playCameraWhoosh() {
  tone(220, 0.32, 0.07)
  window.setTimeout(() => tone(760, 0.22, 0.06), 80)
}
