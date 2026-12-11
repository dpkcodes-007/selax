import { AnimatePresence, motion } from 'framer-motion'
import { useEffect, useRef, useState, type ChangeEvent, type FormEvent } from 'react'
import { audioManager } from '../audio/audioManager'
import { EXPERIENCE_CONFIG } from '../config/experience'

interface LoginScreenProps {
  onUnlockSuccess: () => void
}

const PASSCODE_LENGTH = EXPERIENCE_CONFIG.passcode.length

/**
 * Clean glassmorphism passcode gate for SELAX: The Blue Heart Odyssey.
 * Automatically unlocks as soon as the correct 6-digit passcode is entered,
 * with clear 6-digit visual indicators and no submit button.
 */
export function LoginScreen({ onUnlockSuccess }: LoginScreenProps) {
  const [passcodeInput, setPasscodeInput] = useState('')
  const [errorMessage, setErrorMessage] = useState<string | null>(null)
  const [shakeCount, setShakeCount] = useState(0)
  const [isUnlocking, setIsUnlocking] = useState(false)

  const unlockTimerRef = useRef<number | null>(null)

  useEffect(() => {
    return () => {
      if (unlockTimerRef.current !== null) {
        window.clearTimeout(unlockTimerRef.current)
      }
    }
  }, [])

  const triggerUnlock = () => {
    setErrorMessage(null)
    setIsUnlocking(true)
    audioManager.playSfx('loginUnlock')

    unlockTimerRef.current = window.setTimeout(() => {
      onUnlockSuccess()
    }, 950)
  }

  const handleChange = (e: ChangeEvent<HTMLInputElement>) => {
    if (isUnlocking) return

    const digitsOnly = e.target.value.replace(/\D/g, '').slice(0, PASSCODE_LENGTH)
    setPasscodeInput(digitsOnly)
    if (errorMessage) setErrorMessage(null)

    if (digitsOnly.length === PASSCODE_LENGTH) {
      if (digitsOnly === EXPERIENCE_CONFIG.passcode) {
        triggerUnlock()
      } else {
        setErrorMessage('Incorrect passcode. Please try again.')
        setPasscodeInput('')
        setShakeCount((c) => c + 1)
      }
    }
  }

  const handleSubmit = (e: FormEvent<HTMLFormElement>) => {
    e.preventDefault()
    if (isUnlocking) return

    if (passcodeInput.length < PASSCODE_LENGTH) {
      setErrorMessage(`Please enter the ${PASSCODE_LENGTH}-digit passcode.`)
      setShakeCount((c) => c + 1)
      return
    }

    if (passcodeInput === EXPERIENCE_CONFIG.passcode) {
      triggerUnlock()
    } else {
      setErrorMessage('Incorrect passcode. Please try again.')
      setPasscodeInput('')
      setShakeCount((c) => c + 1)
    }
  }

  return (
    <div className="relative z-20 flex min-h-dvh w-full items-center justify-center px-4 py-8 sm:px-6">
      <motion.section
        aria-label="Passcode Login"
        initial={{ opacity: 0, y: 24, scale: 0.96, filter: 'blur(8px)' }}
        animate={
          isUnlocking
            ? {
                opacity: 0,
                scale: 1.06,
                y: -12,
                filter: 'blur(10px)',
              }
            : {
                opacity: 1,
                y: 0,
                scale: 1,
                filter: 'blur(0px)',
                x: shakeCount > 0 ? [0, -9, 9, -6, 6, -3, 3, 0] : 0,
              }
        }
        transition={
          isUnlocking
            ? { duration: 0.8, delay: 0.2, ease: [0.22, 1, 0.36, 1] }
            : { duration: 0.5, ease: [0.22, 1, 0.36, 1] }
        }
        className="relative w-full max-w-md overflow-hidden rounded-3xl border border-cyan-200/25 bg-slate-950/45 p-6 text-center shadow-[0_24px_90px_rgba(14,165,233,0.28)] backdrop-blur-2xl sm:p-9"
      >
        <div
          aria-hidden="true"
          className="pointer-events-none absolute inset-0 rounded-3xl bg-gradient-to-br from-cyan-300/15 via-transparent to-blue-500/10"
        />

        {/* Animated lock icon */}
        <div className="relative mx-auto mb-5 flex h-14 w-14 items-center justify-center">
          <motion.div
            aria-hidden="true"
            className="absolute inset-0 rounded-full bg-cyan-400/25 blur-lg"
            animate={
              isUnlocking
                ? { scale: [1, 2.2], opacity: [0.6, 0] }
                : { scale: [0.95, 1.18, 0.95], opacity: [0.35, 0.65, 0.35] }
            }
            transition={{
              duration: isUnlocking ? 0.7 : 2.8,
              repeat: isUnlocking ? 0 : Infinity,
              ease: 'easeInOut',
            }}
          />
          <motion.div
            className="relative flex h-14 w-14 items-center justify-center rounded-2xl border border-cyan-300/30 bg-cyan-500/10 text-cyan-200 shadow-[inset_0_1px_1px_rgba(255,255,255,0.2)]"
            animate={
              isUnlocking
                ? { scale: [1, 1.15, 1.05], borderColor: 'rgba(103,232,249,0.75)' }
                : { scale: 1 }
            }
            transition={{ duration: 0.45 }}
          >
            {isUnlocking ? (
              <svg
                xmlns="http://www.w3.org/2000/svg"
                viewBox="0 0 24 24"
                fill="none"
                stroke="currentColor"
                strokeWidth={1.8}
                strokeLinecap="round"
                strokeLinejoin="round"
                className="h-6 w-6 text-cyan-200"
                aria-hidden="true"
              >
                <rect x="3" y="11" width="18" height="11" rx="2" ry="2" />
                <path d="M7 11V7a5 5 0 0 1 9.9-1" />
              </svg>
            ) : (
              <svg
                xmlns="http://www.w3.org/2000/svg"
                viewBox="0 0 24 24"
                fill="none"
                stroke="currentColor"
                strokeWidth={1.8}
                strokeLinecap="round"
                strokeLinejoin="round"
                className="h-6 w-6 text-cyan-200"
                aria-hidden="true"
              >
                <rect x="3" y="11" width="18" height="11" rx="2" ry="2" />
                <path d="M7 11V7a5 5 0 0 1 10 0v4" />
              </svg>
            )}
          </motion.div>
        </div>

        {/* Clean, simple single-line welcome copy with birthday passcode cue */}
        <h1 className="relative whitespace-nowrap font-serif text-[1.35rem] font-semibold tracking-wide text-sky-50 drop-shadow-[0_0_18px_rgba(56,189,248,0.35)] sm:text-3xl">
          Welcome, {EXPERIENCE_CONFIG.displayName} 💙
        </h1>
        <p className="relative mt-2 text-sm tracking-wide text-cyan-100/80 sm:text-base">
          Please enter your 6-digit birthday passcode.
        </p>

        {/* Auto-submitting 6-digit passcode form */}
        <form onSubmit={handleSubmit} className="relative mt-6 space-y-4" noValidate>
          <div className="relative flex items-center">
            <span
              className="pointer-events-none absolute left-4 flex items-center text-cyan-300/75"
              aria-hidden="true"
            >
              <svg
                xmlns="http://www.w3.org/2000/svg"
                viewBox="0 0 24 24"
                fill="none"
                stroke="currentColor"
                strokeWidth={1.8}
                strokeLinecap="round"
                strokeLinejoin="round"
                className="h-4 w-4"
              >
                <rect x="3" y="11" width="18" height="11" rx="2" ry="2" />
                <path d="M7 11V7a5 5 0 0 1 10 0v4" />
              </svg>
            </span>

            <input
              type="password"
              inputMode="numeric"
              maxLength={PASSCODE_LENGTH}
              autoComplete="off"
              autoFocus
              aria-label="Enter 6-digit passcode"
              placeholder="6-digit passcode"
              value={passcodeInput}
              disabled={isUnlocking}
              onChange={handleChange}
              className="w-full rounded-2xl border border-cyan-300/25 bg-slate-900/55 py-3.5 pr-4 pl-11 text-center text-base tracking-[0.35em] text-sky-50 placeholder:tracking-normal placeholder:text-cyan-200/45 transition-all duration-200 focus:border-cyan-300/65 focus:bg-slate-900/75 focus:shadow-[0_0_24px_rgba(56,189,248,0.22)] focus:outline-none disabled:opacity-60"
            />
          </div>

          {/* 6-digit visual dot indicators */}
          <div
            className="flex items-center justify-center gap-2.5 pt-1"
            aria-hidden="true"
          >
            {Array.from({ length: PASSCODE_LENGTH }, (_, idx) => {
              const filled = idx < passcodeInput.length
              return (
                <motion.span
                  key={idx}
                  animate={{
                    scale: filled ? 1.15 : 1,
                    backgroundColor: filled
                      ? 'rgba(103, 232, 249, 0.95)'
                      : 'rgba(148, 163, 184, 0.25)',
                  }}
                  transition={{ duration: 0.18 }}
                  className="h-2.5 w-2.5 rounded-full shadow-[0_0_10px_rgba(56,189,248,0.5)]"
                />
              )
            })}
          </div>

          <AnimatePresence mode="wait">
            {isUnlocking && (
              <motion.p
                key="unlocking-status"
                initial={{ opacity: 0, y: -4 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0 }}
                className="text-xs font-medium tracking-wider text-cyan-200 sm:text-sm"
              >
                Entering... 💙
              </motion.p>
            )}

            {!isUnlocking && errorMessage && (
              <motion.p
                key="login-error"
                role="alert"
                initial={{ opacity: 0, y: -6 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, y: -4 }}
                transition={{ duration: 0.25 }}
                className="rounded-xl border border-sky-300/25 bg-sky-500/10 px-3.5 py-2 text-xs font-medium text-sky-100 sm:text-sm"
              >
                {errorMessage}
              </motion.p>
            )}
          </AnimatePresence>
        </form>
      </motion.section>
    </div>
  )
}
