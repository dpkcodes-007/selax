import type { ExperienceConfig } from '../types/experience'

/**
 * Central configuration for SELAX's birthday experience.
 * Update personal details or the access-gate passcode here.
 */
export const EXPERIENCE_CONFIG: ExperienceConfig = {
  title: 'For Selax',
  subtitle: '21st Birthday Experience',
  honoreeName: 'Selva Laxmi',
  displayName: 'SELAX',
  age: 21,
  passcode: '121205',
  theme: {
    alpineNight: '#020617',
    deepGlacier: '#071b3c',
    auroraBlue: '#0ea5e9',
    iceCyan: '#67e8f9',
    starlight: '#e0f2fe',
  },
  audio: {
    // Configure external audio paths here later (e.g. '/audio/heart-chime.mp3').
    // When empty or missing, built-in soft Howler audio plays gracefully without errors.
    heartChimePath: '',
    candleBlowPath: '',
    cakeCutPath: '',
    birthdayChimePath: '',
    letterOpenPath: '',
    letterMusicPath: '',
  },
}
