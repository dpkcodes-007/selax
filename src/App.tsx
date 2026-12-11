import { AnimatePresence, MotionConfig } from 'framer-motion'
import { lazy, Suspense, useEffect, useState } from 'react'
import { audioManager } from './audio/audioManager'
import { AudioControls } from './components/AudioControls'
import { LoadingScreen } from './components/LoadingScreen'
import { SwissAlpineBackdrop } from './components/SwissAlpineBackdrop'
import { EXPERIENCE_CONFIG } from './config/experience'
import { useViewport } from './hooks/useViewport'
import { IntroHeartScreen } from './screens/IntroHeartScreen'
import { LoginScreen } from './screens/LoginScreen'
import type { ExperienceStage } from './types/experience'

// Lazy-load heavy 3D and later journey screens to keep initial login bundle fast
const BlueHeartWorldScreen = lazy(() =>
  import('./screens/BlueHeartWorldScreen').then((m) => ({
    default: m.BlueHeartWorldScreen,
  })),
)
const BlueBalloonBlastScreen = lazy(() =>
  import('./screens/BlueBalloonBlastScreen').then((m) => ({
    default: m.BlueBalloonBlastScreen,
  })),
)
const CakeCelebrationScreen = lazy(() =>
  import('./screens/CakeCelebrationScreen').then((m) => ({
    default: m.CakeCelebrationScreen,
  })),
)
const PhotoGalleryScreen = lazy(() =>
  import('./screens/PhotoGalleryScreen').then((m) => ({
    default: m.PhotoGalleryScreen,
  })),
)
const PersonalLetterScreen = lazy(() =>
  import('./screens/PersonalLetterScreen').then((m) => ({
    default: m.PersonalLetterScreen,
  })),
)

/**
 * SELAX: The Blue Heart Odyssey root orchestrator.
 * Transitions through:
 * 1. Clickable SELAX blue heart intro (bursts & releases flying butterflies)
 * 2. Personalized Switzerland-themed login gate
 * 3. 3D Blue Heart World with interactive floating memory hearts & hidden Easter egg
 * 4. Slide 3: Blue Balloon Blast & sequential appreciation phrases
 * 5. Slide 4: Interactive 21st Birthday Cake Celebration
 * 6. Personal Photo Gallery
 * 7. Personal Birthday Letter & Envelope Opening Experience
 * 8. Grand Cinematic Finale inside the 3D Blue Heart World
 */
export function App() {
  const { isMobile } = useViewport()
  const [stage, setStage] = useState<ExperienceStage>('intro')
  const [hasReachedFinale, setHasReachedFinale] = useState(false)

  // Dispose centrally managed audio resources when app unmounts
  useEffect(() => {
    return () => {
      audioManager.dispose()
    }
  }, [])

  const showBackdrop =
    stage !== 'odyssey' &&
    stage !== 'finale' &&
    stage !== 'celebration' &&
    stage !== 'cake'

  return (
    <MotionConfig reducedMotion="user">
      <main
        data-viewport={isMobile ? 'mobile' : 'desktop'}
        aria-label={EXPERIENCE_CONFIG.title}
        className="odyssey-backdrop relative min-h-dvh w-screen overflow-hidden"
      >
        {showBackdrop && (
          <SwissAlpineBackdrop showFloatingHearts={stage !== 'letter'} />
        )}

        <Suspense fallback={<LoadingScreen isVisible />}>
          <AnimatePresence mode="wait">
            {stage === 'intro' && (
              <IntroHeartScreen
                key="intro-heart-screen"
                onComplete={() => setStage('passcode')}
              />
            )}

            {stage === 'passcode' && (
              <LoginScreen
                key="login-screen"
                onUnlockSuccess={() => setStage('odyssey')}
              />
            )}

            {(stage === 'odyssey' || stage === 'finale') && (
              <BlueHeartWorldScreen
                key="blue-heart-world"
                autoStartFinale={stage === 'finale'}
                showFinaleButton={hasReachedFinale}
                onEnterCelebration={() => setStage('celebration')}
                onFinaleReplay={() => setStage('odyssey')}
              />
            )}

            {stage === 'celebration' && (
              <BlueBalloonBlastScreen
                key="blue-balloon-blast"
                onBackToOdyssey={() => setStage('odyssey')}
                onContinueNext={() => setStage('cake')}
              />
            )}

            {stage === 'cake' && (
              <CakeCelebrationScreen
                key="cake-celebration"
                onBackToCelebration={() => setStage('celebration')}
                onContinueNext={() => setStage('gallery')}
              />
            )}

            {stage === 'gallery' && (
              <PhotoGalleryScreen
                key="photo-gallery"
                onBackToCake={() => setStage('cake')}
                onContinueNext={() => setStage('letter')}
              />
            )}

            {stage === 'letter' && (
              <PersonalLetterScreen
                key="personal-letter"
                onBackToGallery={() => setStage('gallery')}
                onContinueNext={() => {
                  setHasReachedFinale(true)
                  setStage('finale')
                }}
              />
            )}
          </AnimatePresence>
        </Suspense>

        {stage === 'letter' && <AudioControls />}
      </main>
    </MotionConfig>
  )
}

export default App
