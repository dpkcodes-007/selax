import { AUDIO_CONFIG, type SfxId } from '../data/audioConfig'

export interface AudioStateSnapshot {
  masterVolume: number
  isMuted: boolean
  isMusicEnabled: boolean
  isMusicPlaying: boolean
  hasInteracted: boolean
}

type Listener = (state: AudioStateSnapshot) => void

class AudioManager {
  private music: HTMLAudioElement | null = null
  private listeners = new Set<Listener>()
  private state: AudioStateSnapshot = {
    masterVolume: AUDIO_CONFIG.defaultMasterVolume,
    isMuted: false,
    isMusicEnabled: true,
    isMusicPlaying: false,
    hasInteracted: false,
  }

  private emit() {
    const snapshot = { ...this.state }
    this.listeners.forEach((listener) => listener(snapshot))
  }

  subscribe(listener: Listener) {
    this.listeners.add(listener)
    listener({ ...this.state })
    return () => {
      this.listeners.delete(listener)
    }
  }

  getState() {
    return { ...this.state }
  }

  private ensureMusic() {
    if (this.music) return this.music
    if (!AUDIO_CONFIG.backgroundMusic.src) return null

    const music = new Audio(AUDIO_CONFIG.backgroundMusic.src)
    music.loop = true
    music.preload = 'auto'
    music.addEventListener('playing', () => {
      this.state.isMusicPlaying = true
      this.emit()
    })
    music.addEventListener('pause', () => {
      this.state.isMusicPlaying = false
      this.emit()
    })
    music.addEventListener('error', () => {
      this.state.isMusicPlaying = false
      this.emit()
    })
    this.music = music
    return music
  }

  private updateMusicVolume() {
    if (!this.music) return
    this.music.volume =
      (this.state.isMuted ? 0 : this.state.masterVolume) *
      AUDIO_CONFIG.backgroundMusic.volume
  }

  markInteracted() {
    this.state.hasInteracted = true
    this.emit()
  }

  async startMusic() {
    this.markInteracted()
    if (!this.state.isMusicEnabled || this.state.isMuted) return
    const music = this.ensureMusic()
    if (!music) return
    this.updateMusicVolume()
    try {
      await music.play()
    } catch {
      // Browsers may block playback until a later user gesture.
    }
  }

  stopMusic() {
    if (!this.music) return
    this.music.pause()
    this.music.currentTime = 0
    this.state.isMusicPlaying = false
    this.emit()
  }

  toggleMuted() {
    this.state.isMuted = !this.state.isMuted
    this.updateMusicVolume()
    if (!this.state.isMuted) void this.startMusic()
    else this.music?.pause()
    this.emit()
  }

  toggleMusicEnabled() {
    this.state.isMusicEnabled = !this.state.isMusicEnabled
    if (this.state.isMusicEnabled) void this.startMusic()
    else this.music?.pause()
    this.emit()
  }

  setMasterVolume(volume: number) {
    this.state.masterVolume = Math.min(1, Math.max(0, volume))
    this.updateMusicVolume()
    this.emit()
  }

  playSfx(id: SfxId) {
    if (this.state.isMuted) return
    const config = AUDIO_CONFIG.sfx[id]
    if (config.src) {
      const sfx = new Audio(config.src)
      sfx.volume = this.state.masterVolume * config.volume
      void sfx.play().catch(() => undefined)
      return
    }

    try {
      const context = new AudioContext()
      const oscillator = context.createOscillator()
      const gain = context.createGain()
      const now = context.currentTime
      oscillator.type = id === 'candleBlow' ? 'triangle' : 'sine'
      oscillator.frequency.setValueAtTime(
        id === 'loginUnlock' || id === 'heartSelect' ? 620 : 440,
        now,
      )
      oscillator.frequency.exponentialRampToValueAtTime(
        id === 'balloonBlast' ? 180 : 520,
        now + 0.12,
      )
      gain.gain.setValueAtTime(config.volume * this.state.masterVolume, now)
      gain.gain.exponentialRampToValueAtTime(0.001, now + 0.18)
      oscillator.connect(gain)
      gain.connect(context.destination)
      oscillator.start(now)
      oscillator.stop(now + 0.19)
      oscillator.addEventListener('ended', () => void context.close())
    } catch {
      // Audio is enhancement-only.
    }
  }

  dispose() {
    this.music?.pause()
    this.music = null
    this.listeners.clear()
  }
}

export const audioManager = new AudioManager()
