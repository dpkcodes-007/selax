import { audioManager } from './audioManager'

export function playLetterOpenSound() {
  audioManager.playSfx('envelopeOpen')
}

export function startLetterBackgroundMusic() {
  void audioManager.startMusic()
}

export function stopLetterBackgroundMusic() {
  audioManager.stopMusic()
}

export function disposeLetterAudio() {
  stopLetterBackgroundMusic()
}
