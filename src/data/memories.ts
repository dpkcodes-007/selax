/**
 * Editable memory data for SELAX: The Blue Heart Odyssey.
 * Update titles, messages, 3D positions, or optional image paths here
 * without modifying any 3D scene code.
 */
export interface OdysseyMemory {
  id: string
  title: string
  message: string
  position: [number, number, number]
  image?: string
  scale?: number
  color?: string
  emissive?: string
  lightColor?: string
}

export const ODYSSEY_MEMORIES: OdysseyMemory[] = [
  {
    id: 'odyssey-memory-1',
    title: 'Memory #1',
    message:
      'This is a placeholder for a special memory. Replace this message whenever you are ready to share a favorite moment together.',
    position: [-3.0, 1.55, -2.0],
    scale: 0.34,
    color: '#7dd3fc',
    emissive: '#0ea5e9',
    lightColor: '#38bdf8',
  },
  {
    id: 'odyssey-memory-2',
    title: 'Memory #2',
    message:
      'Another quiet starlight memory waiting to be written. Edit this text and optionally add an image path in src/data/memories.ts.',
    position: [3.1, 2.15, -1.8],
    scale: 0.3,
    color: '#67e8f9',
    emissive: '#06b6d4',
    lightColor: '#22d3ee',
  },
  {
    id: 'odyssey-memory-3',
    title: 'Memory #3',
    message:
      'A placeholder keepsake floating above the alpine lake. Customize the title, story, and optional photo anytime.',
    position: [-2.2, 3.65, -4.5],
    scale: 0.28,
    color: '#93c5fd',
    emissive: '#2563eb',
    lightColor: '#60a5fa',
  },
  {
    id: 'odyssey-memory-4',
    title: 'Memory #4',
    message:
      'A gentle blue memory spark hovering near the shoreline. Add your personal note here whenever you wish.',
    position: [1.85, 1.3, 2.7],
    scale: 0.26,
    color: '#a5f3fc',
    emissive: '#0891b2',
    lightColor: '#22d3ee',
  },
  {
    id: 'odyssey-memory-5',
    title: 'Memory #5',
    message:
      'The fifth glowing heart placeholder. Ready for your own words and optional memory photo.',
    position: [-1.95, 1.15, 2.9],
    scale: 0.25,
    color: '#bae6fd',
    emissive: '#0284c7',
    lightColor: '#7dd3fc',
  },
]

export interface BirthdayNote {
  heading: string
  message: string
  signature: string
}

export const BIRTHDAY_NOTE: BirthdayNote = {
  heading: 'Happy Birthday, Selva Laxmi 💙',
  message:
    'May this year bring you gentle mornings, endless laughter, and quiet moments that feel just as bright as your heart. Thank you for filling every ordinary day with warmth, kindness, and unforgettable memories—wishing you all the joy in the world today and always.',
  signature: 'With warmth and gratitude, always',
}

export interface SecretMessage {
  badge: string
  title: string
  message: string
}

export const SECRET_EASTER_EGG: SecretMessage = {
  badge: 'Secret Memory Unlocked',
  title: 'Just Between Us 💙',
  message:
    'You found the hidden heart! No matter how busy life gets or how many miles lie between us, you will always have a special corner of this little universe cheering you on.',
}

export interface HeartMemory {
  id: string
  title: string
  message: string
  position: [number, number, number]
  scale: number
  color: string
  emissive: string
  lightColor: string
  phase: number
  bobSpeed: number
  spinSpeed: number
}

/**
 * Edit the titles, messages, and 3D positions below to customize each floating heart.
 */
export const HEART_MEMORIES: HeartMemory[] = [
  {
    id: 'memory-1',
    title: 'The Day We Met',
    message:
      'What started as a simple hello turned into one of the best friendships I have ever known. From that very first conversation, everything felt easy, warm, and meant to be.',
    position: [-4.6, 1.45, -2.4],
    scale: 0.34,
    color: '#7dd3fc',
    emissive: '#0ea5e9',
    lightColor: '#38bdf8',
    phase: 0.2,
    bobSpeed: 0.85,
    spinSpeed: 0.42,
  },
  {
    id: 'memory-2',
    title: 'Midnight Talks',
    message:
      'Hours disappear whenever we talk about everything and nothing at all. Thank you for always listening with patience, honesty, and a kind heart, no matter how late it gets.',
    position: [4.8, 1.9, -1.8],
    scale: 0.3,
    color: '#67e8f9',
    emissive: '#06b6d4',
    lightColor: '#22d3ee',
    phase: 1.4,
    bobSpeed: 0.72,
    spinSpeed: -0.36,
  },
  {
    id: 'memory-3',
    title: 'Unstoppable Laughter',
    message:
      'Some of my favorite moments are the ones where we laughed until we could barely catch our breath. Even the most ordinary days become unforgettable when you are around.',
    position: [-2.8, 3.3, -5.6],
    scale: 0.28,
    color: '#93c5fd',
    emissive: '#2563eb',
    lightColor: '#60a5fa',
    phase: 2.5,
    bobSpeed: 0.9,
    spinSpeed: 0.38,
  },
  {
    id: 'memory-4',
    title: 'Rainy Day Comfort',
    message:
      'Whenever life felt a little too loud or overwhelming, your calm presence always reminded me that everything would be okay. True friends make even stormy skies feel gentle.',
    position: [3.2, 1.15, 3.8],
    scale: 0.26,
    color: '#67e8f9',
    emissive: '#0891b2',
    lightColor: '#22d3ee',
    phase: 3.7,
    bobSpeed: 0.95,
    spinSpeed: -0.45,
  },
  {
    id: 'memory-5',
    title: 'Little Adventures',
    message:
      'Whether we had a plan or just wandered with nowhere to be, every detour turned into a story worth keeping. Here is to many more spontaneous memories ahead of us.',
    position: [-6.4, 2.75, 2.9],
    scale: 0.36,
    color: '#38bdf8',
    emissive: '#0284c7',
    lightColor: '#38bdf8',
    phase: 4.1,
    bobSpeed: 0.68,
    spinSpeed: 0.31,
  },
  {
    id: 'memory-6',
    title: 'Quiet Support',
    message:
      'You have a rare gift for showing up right when it matters most, often without needing a single word. Knowing you are in my corner makes every challenge feel smaller.',
    position: [6.6, 3.1, -5.4],
    scale: 0.38,
    color: '#7dd3fc',
    emissive: '#0284c7',
    lightColor: '#38bdf8',
    phase: 5.2,
    bobSpeed: 0.78,
    spinSpeed: -0.29,
  },
  {
    id: 'memory-7',
    title: 'Under the Stars',
    message:
      'Looking back on all the seasons we have shared makes me grateful for every step of the journey. No matter how far we go, the bond we built stays bright and steady.',
    position: [0.6, 4.4, -7.2],
    scale: 0.29,
    color: '#a5f3fc',
    emissive: '#06b6d4',
    lightColor: '#67e8f9',
    phase: 2.1,
    bobSpeed: 0.82,
    spinSpeed: 0.4,
  },
  {
    id: 'memory-8',
    title: 'Grateful for You',
    message:
      'Thank you for being someone I can always trust, celebrate with, and lean on. Having a friend like you is a quiet kind of magic I will never take for granted.',
    position: [-3.9, 1.05, 4.9],
    scale: 0.24,
    color: '#93c5fd',
    emissive: '#1d4ed8',
    lightColor: '#60a5fa',
    phase: 0.9,
    bobSpeed: 1.02,
    spinSpeed: -0.48,
  },
]
