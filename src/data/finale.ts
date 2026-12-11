export interface FinaleMessageConfig {
  heading: string
  subtext: string
}

export interface SecretEggConfig {
  badge: string
  title: string
  message: string
}

/**
 * Editable Final Birthday Message for the Grand Cinematic Finale.
 * Customize the heading or subtext here without changing scene or animation code.
 */
export const FINALE_MESSAGE: FinaleMessageConfig = {
  heading: 'Happy 21st Birthday, Selva Laxmi 💙',
  subtext:
    "Keep shining. Your journey is just beginning. Life takes you where you want to be, and don't ever forget I'm always around.",
}

/**
 * Editable Hidden Easter Egg message revealed when triple-clicking the central heart.
 */
export const SECRET_EASTER_EGG_CONFIG: SecretEggConfig = {
  badge: 'Hidden Blue Heart',
  title: 'For You, Selax 💙',
  message: `So today isn't about cake or candles or a website full of blue hearts, although yes, I built you a whole universe because even a small message beside a photo could never hold everything you are to me. Today is about saying it out loud. You are one of the great, rare, unrepeatable people of my life. Not for what you do for me, but for who you are when no one's watching. The kindness you think no one notices, the softness behind your humour, the way you love people carefully, fiercely, completely.
I hope this year is gentle with you. And on the days it isn't, remember there's a person on the other side of this screen, and of your life, who is always, always glad you exist.
Happy birthday, Selax. The world is better because you're in it. Mine especially.
Forever your headache 💙`,
}
