export type ExperienceStage =
  | 'intro'
  | 'loading'
  | 'passcode'
  | 'odyssey'
  | 'celebration'
  | 'cake'
  | 'gallery'
  | 'letter'
  | 'finale'

export interface OdysseyTheme {
  alpineNight: string
  deepGlacier: string
  auroraBlue: string
  iceCyan: string
  starlight: string
}

export interface OdysseyAudioConfig {
  /**
   * Optional path to a custom chime sound file (e.g. '/audio/heart-chime.mp3').
   * Leave empty to use the built-in soft synthesized chime.
   */
  heartChimePath: string
  candleBlowPath: string
  cakeCutPath: string
  birthdayChimePath: string
  letterOpenPath: string
  letterMusicPath: string
}

export interface ExperienceConfig {
  title: string
  subtitle: string
  honoreeName: string
  displayName: string
  age: number
  /**
   * Simple birthday access-gate passcode.
   * Must remain configurable here and never be rendered in the UI.
   */
  passcode: string
  theme: OdysseyTheme
  audio: OdysseyAudioConfig
}
