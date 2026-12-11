import { audioManager } from './audioManager'

export function playCandleBlowSound() {
  audioManager.playSfx('candleBlow')
}

export function playBirthdayCelebrationSound() {
  audioManager.playSfx('phraseReveal')
}

export function playCakeCutSound() {
  audioManager.playSfx('cakeCut')
}

export function disposeCakeAudio() {}
