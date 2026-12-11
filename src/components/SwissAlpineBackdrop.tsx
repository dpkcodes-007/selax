import { motion } from 'framer-motion'

interface StarSpec {
  id: number
  left: string
  top: string
  size: number
  delay: number
  duration: number
}

interface ParticleSpec {
  id: number
  left: string
  bottom: string
  size: number
  delay: number
  duration: number
  driftX: number
}

interface FloatingHeartSpec {
  id: number
  left: string
  bottom: string
  sizeClass: string
  delay: number
  duration: number
  driftX: number
}

function createSeededRandom(seed: number) {
  let s = seed >>> 0
  return () => {
    s = (s + 0x6d2b79f5) | 0
    let t = Math.imul(s ^ (s >>> 15), 1 | s)
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296
  }
}

const STARS: StarSpec[] = (() => {
  const rand = createSeededRandom(121205)
  return Array.from({ length: 58 }, (_, id) => ({
    id,
    left: `${(rand() * 100).toFixed(2)}%`,
    top: `${(rand() * 56).toFixed(2)}%`,
    size: 1.4 + rand() * 2.2,
    delay: rand() * 3.5,
    duration: 2.4 + rand() * 3.2,
  }))
})()

const PARTICLES: ParticleSpec[] = (() => {
  const rand = createSeededRandom(210521)
  return Array.from({ length: 20 }, (_, id) => ({
    id,
    left: `${(6 + rand() * 88).toFixed(2)}%`,
    bottom: `${(8 + rand() * 55).toFixed(2)}%`,
    size: 3 + rand() * 4.5,
    delay: rand() * 4,
    duration: 6 + rand() * 5,
    driftX: (rand() - 0.5) * 34,
  }))
})()

const FLOATING_HEARTS: FloatingHeartSpec[] = [
  { id: 1, left: '10%', bottom: '18%', sizeClass: 'text-sm sm:text-base', delay: 0.2, duration: 9, driftX: 16 },
  { id: 2, left: '22%', bottom: '12%', sizeClass: 'text-xs sm:text-sm', delay: 2.1, duration: 11, driftX: -14 },
  { id: 3, left: '36%', bottom: '20%', sizeClass: 'text-xs', delay: 4.0, duration: 10, driftX: 12 },
  { id: 4, left: '66%', bottom: '16%', sizeClass: 'text-xs sm:text-sm', delay: 1.3, duration: 10.5, driftX: -18 },
  { id: 5, left: '80%', bottom: '22%', sizeClass: 'text-sm sm:text-base', delay: 3.4, duration: 9.5, driftX: 14 },
  { id: 6, left: '90%', bottom: '14%', sizeClass: 'text-xs', delay: 5.0, duration: 11.5, driftX: -12 },
]

interface SwissAlpineBackdropProps {
  showFloatingHearts?: boolean
}

function SwissAlpsSvg({ isReflection = false }: { isReflection?: boolean }) {
  return (
    <svg
      viewBox="0 0 1440 420"
      preserveAspectRatio="none"
      className={
        isReflection
          ? 'h-full w-full -scale-y-100 opacity-35 blur-[2.5px]'
          : 'h-full w-full'
      }
      aria-hidden="true"
    >
      <defs>
        <linearGradient id={isReflection ? 'alpsFarRef' : 'alpsFar'} x1="0" y1="0" x2="0" y2="1">
          <stop offset="0%" stopColor="#163b6d" stopOpacity="0.85" />
          <stop offset="100%" stopColor="#071b3b" stopOpacity="0.95" />
        </linearGradient>
        <linearGradient id={isReflection ? 'alpsMidRef' : 'alpsMid'} x1="0" y1="0" x2="0" y2="1">
          <stop offset="0%" stopColor="#0f2c56" />
          <stop offset="100%" stopColor="#05132c" />
        </linearGradient>
        <linearGradient id={isReflection ? 'snowCapRef' : 'snowCap'} x1="0" y1="0" x2="0" y2="1">
          <stop offset="0%" stopColor="#e0f2fe" stopOpacity="0.95" />
          <stop offset="55%" stopColor="#7dd3fc" stopOpacity="0.65" />
          <stop offset="100%" stopColor="#0ea5e9" stopOpacity="0.08" />
        </linearGradient>
        <linearGradient id={isReflection ? 'snowShadowRef' : 'snowShadow'} x1="0" y1="0" x2="0" y2="1">
          <stop offset="0%" stopColor="#38bdf8" stopOpacity="0.38" />
          <stop offset="100%" stopColor="#082f49" stopOpacity="0.05" />
        </linearGradient>
      </defs>

      {/* Distant Swiss Alpine Peaks */}
      <path
        d="M0,420 L0,290 L130,205 L245,260 L380,150 L515,245 L650,175 L780,255 L930,130 L1075,235 L1215,165 L1340,240 L1440,195 L1440,420 Z"
        fill={`url(#${isReflection ? 'alpsFarRef' : 'alpsFar'})`}
      />

      {/* Midground Snow-Covered Alps */}
      <path
        d="M0,420 L0,335 L95,255 L195,310 L325,185 L455,290 L575,215 L715,315 L845,195 L985,295 L1125,175 L1275,295 L1385,235 L1440,275 L1440,420 Z"
        fill={`url(#${isReflection ? 'alpsMidRef' : 'alpsMid'})`}
      />

      {/* Moonlit Snow Faces */}
      <polygon points="325,185 388,242 345,258 310,235" fill={`url(#${isReflection ? 'snowCapRef' : 'snowCap'})`} />
      <polygon points="325,185 310,235 268,265 292,222" fill={`url(#${isReflection ? 'snowShadowRef' : 'snowShadow'})`} />

      <polygon points="575,215 635,270 582,282 554,252" fill={`url(#${isReflection ? 'snowCapRef' : 'snowCap'})`} />
      <polygon points="575,215 554,252 518,278 542,238" fill={`url(#${isReflection ? 'snowShadowRef' : 'snowShadow'})`} />

      <polygon points="845,195 912,258 862,268 832,238" fill={`url(#${isReflection ? 'snowCapRef' : 'snowCap'})`} />
      <polygon points="845,195 832,238 785,268 810,226" fill={`url(#${isReflection ? 'snowShadowRef' : 'snowShadow'})`} />

      <polygon points="1125,175 1196,248 1142,262 1106,225" fill={`url(#${isReflection ? 'snowCapRef' : 'snowCap'})`} />
      <polygon points="1125,175 1106,225 1052,258 1084,212" fill={`url(#${isReflection ? 'snowShadowRef' : 'snowShadow'})`} />

      <polygon points="930,130 982,190 936,196 914,172" fill={`url(#${isReflection ? 'snowCapRef' : 'snowCap'})`} />
      <polygon points="380,150 426,204 385,212 365,185" fill={`url(#${isReflection ? 'snowCapRef' : 'snowCap'})`} />
    </svg>
  )
}

/**
 * Cinematic Switzerland + Blue Heart Odyssey atmospheric backdrop:
 * starry night sky, drifting blue Northern Lights, snow-capped Swiss Alps,
 * reflective alpine lake, glowing blue particles, and subtle floating blue hearts.
 */
export function SwissAlpineBackdrop({
  showFloatingHearts = true,
}: SwissAlpineBackdropProps) {
  return (
    <div
      aria-hidden="true"
      className="pointer-events-none fixed inset-0 overflow-hidden bg-gradient-to-b from-[#010514] via-[#06183b] to-[#0a2d5a]"
    >
      {/* Ambient soft blue atmospheric glow */}
      <div className="absolute inset-0 bg-[radial-gradient(ellipse_75%_50%_at_50%_35%,rgba(56,189,248,0.18),transparent_70%)]" />

      {/* Twinkling starry night sky */}
      <div className="absolute inset-0">
        {STARS.map((star) => (
          <motion.span
            key={star.id}
            className="absolute rounded-full bg-sky-100 shadow-[0_0_8px_rgba(125,211,252,0.9)]"
            style={{
              left: star.left,
              top: star.top,
              width: `${star.size}px`,
              height: `${star.size}px`,
            }}
            animate={{
              opacity: [0.22, 0.95, 0.22],
              scale: [0.85, 1.2, 0.85],
            }}
            transition={{
              duration: star.duration,
              delay: star.delay,
              repeat: Infinity,
              ease: 'easeInOut',
            }}
          />
        ))}
      </div>

      {/* Magical blue Northern Lights (Aurora Borealis) */}
      <motion.div
        className="absolute -top-12 -left-16 h-80 w-[130%] rounded-full bg-gradient-to-r from-transparent via-cyan-400/35 to-sky-400/20 blur-3xl mix-blend-screen sm:h-[26rem]"
        animate={{
          x: [-28, 32, -28],
          y: [-10, 14, -10],
          rotate: [-4, 2, -4],
          opacity: [0.55, 0.88, 0.55],
        }}
        transition={{
          duration: 14,
          repeat: Infinity,
          ease: 'easeInOut',
        }}
      />
      <motion.div
        className="absolute top-2 -right-20 h-72 w-[125%] rounded-full bg-gradient-to-r from-blue-500/22 via-sky-300/38 to-teal-300/20 blur-3xl mix-blend-screen sm:h-96"
        animate={{
          x: [24, -30, 24],
          y: [12, -12, 12],
          rotate: [3, -3, 3],
          opacity: [0.45, 0.82, 0.45],
        }}
        transition={{
          duration: 17,
          repeat: Infinity,
          ease: 'easeInOut',
        }}
      />
      {/* Shimmering vertical Aurora Borealis curtains above the Alps */}
      <motion.div
        className="absolute -top-10 inset-x-[-10%] h-[52%] -skew-x-12 bg-[repeating-linear-gradient(90deg,transparent_0%,rgba(56,189,248,0.22)_8%,rgba(103,232,249,0.34)_14%,rgba(45,212,191,0.16)_20%,transparent_28%)] [mask-image:linear-gradient(to_bottom,transparent_0%,black_28%,black_62%,transparent_100%)] blur-2xl mix-blend-screen"
        animate={{
          x: [-24, 26, -24],
          opacity: [0.55, 0.85, 0.55],
          scaleY: [0.96, 1.06, 0.96],
        }}
        transition={{
          duration: 11,
          repeat: Infinity,
          ease: 'easeInOut',
        }}
      />
      <motion.div
        className="absolute top-4 inset-x-[-8%] h-[44%] skew-x-6 bg-[repeating-linear-gradient(90deg,transparent_0%,rgba(14,165,233,0.16)_11%,rgba(125,211,252,0.28)_18%,transparent_30%)] [mask-image:linear-gradient(to_bottom,transparent_5%,black_32%,black_68%,transparent_100%)] blur-2xl mix-blend-screen"
        animate={{
          x: [22, -26, 22],
          opacity: [0.4, 0.72, 0.4],
        }}
        transition={{
          duration: 15,
          repeat: Infinity,
          ease: 'easeInOut',
        }}
      />

      {/* Snow-covered Swiss Alps sitting above the alpine lake horizon */}
      <div className="absolute inset-x-0 bottom-[28%] h-[42%] sm:bottom-[30%] sm:h-[46%]">
        <SwissAlpsSvg />
      </div>

      {/* Soft alpine valley mist at mountain shoreline */}
      <div className="absolute inset-x-0 bottom-[26%] h-16 bg-gradient-to-t from-sky-900/45 via-cyan-300/10 to-transparent blur-md sm:bottom-[28%] sm:h-20" />

      {/* Peaceful alpine lake reflecting the mountains & northern lights */}
      <div className="absolute inset-x-0 bottom-0 h-[28%] overflow-hidden bg-gradient-to-b from-[#061e42] via-[#04122b] to-[#010716] sm:h-[30%]">
        {/* Inverted mountain silhouette reflection */}
        <div className="absolute inset-x-0 top-0 h-[135%]">
          <SwissAlpsSvg isReflection />
        </div>

        {/* Inverted aurora reflection shimmer */}
        <motion.div
          className="absolute inset-x-0 top-2 h-24 bg-gradient-to-r from-transparent via-cyan-400/20 to-transparent blur-2xl"
          animate={{
            x: [-24, 24, -24],
            opacity: [0.3, 0.58, 0.3],
          }}
          transition={{
            duration: 12,
            repeat: Infinity,
            ease: 'easeInOut',
          }}
        />

        {/* Subtle rippling water lines */}
        <motion.div
          className="absolute inset-0 bg-[repeating-linear-gradient(180deg,rgba(125,211,252,0.06)_0px,rgba(125,211,252,0.06)_1px,transparent_1px,transparent_9px)]"
          animate={{
            opacity: [0.25, 0.5, 0.25],
            y: [0, 3, 0],
          }}
          transition={{
            duration: 5.5,
            repeat: Infinity,
            ease: 'easeInOut',
          }}
        />

        {/* Crisp lake horizon gleam */}
        <div className="absolute inset-x-0 top-0 h-px bg-gradient-to-r from-transparent via-cyan-300/45 to-transparent" />
      </div>

      {/* Floating glowing blue particles */}
      {PARTICLES.map((particle) => (
        <motion.span
          key={particle.id}
          className="absolute rounded-full bg-cyan-200/80 shadow-[0_0_10px_rgba(56,189,248,0.85)]"
          style={{
            left: particle.left,
            bottom: particle.bottom,
            width: `${particle.size}px`,
            height: `${particle.size}px`,
          }}
          animate={{
            y: [0, -75, -150],
            x: [0, particle.driftX, particle.driftX * 0.5],
            opacity: [0, 0.85, 0],
            scale: [0.7, 1.15, 0.6],
          }}
          transition={{
            duration: particle.duration,
            delay: particle.delay,
            repeat: Infinity,
            ease: 'easeInOut',
          }}
        />
      ))}

      {/* Subtle floating blue hearts */}
      {showFloatingHearts && FLOATING_HEARTS.map((heart) => (
        <motion.span
          key={heart.id}
          className={`absolute ${heart.sizeClass} drop-shadow-[0_0_12px_rgba(56,189,248,0.65)]`}
          style={{
            left: heart.left,
            bottom: heart.bottom,
          }}
          animate={{
            y: [0, -90, -180],
            x: [0, heart.driftX, -heart.driftX * 0.4],
            opacity: [0, 0.62, 0],
            scale: [0.85, 1.08, 0.88],
          }}
          transition={{
            duration: heart.duration,
            delay: heart.delay,
            repeat: Infinity,
            ease: 'easeInOut',
          }}
        >
          💙
        </motion.span>
      ))}
    </div>
  )
}
