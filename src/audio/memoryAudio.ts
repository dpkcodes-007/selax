import { audioManager } from './audioManager'

export function playMemorySelectChime() {
  audioManager.playSfx('memoryCardOpen')
}

export function disposeMemoryAudio() {}
