import { useCallback, useEffect, useRef, useState } from 'react'

export type MicStatus =
  | 'idle'
  | 'requesting'
  | 'listening'
  | 'denied'
  | 'unsupported'

interface UseMicBlowDetectorOptions {
  onBlowDetected: () => void
}

/**
 * Listens for a sustained blowing burst via Web Audio API AnalyserNode
 * only after explicit user permission is granted.
 * Reports 'denied' or 'unsupported' honestly if microphone access fails.
 */
export function useMicBlowDetector({
  onBlowDetected,
}: UseMicBlowDetectorOptions) {
  const [micStatus, setMicStatus] = useState<MicStatus>('idle')
  const [breathLevel, setBreathLevel] = useState(0)

  const streamRef = useRef<MediaStream | null>(null)
  const audioCtxRef = useRef<AudioContext | null>(null)
  const rafRef = useRef<number | null>(null)
  const sustainedFramesRef = useRef(0)
  const onBlowRef = useRef(onBlowDetected)

  useEffect(() => {
    onBlowRef.current = onBlowDetected
  }, [onBlowDetected])

  const stopListening = useCallback(() => {
    if (rafRef.current !== null) {
      window.cancelAnimationFrame(rafRef.current)
      rafRef.current = null
    }
    if (streamRef.current) {
      for (const track of streamRef.current.getTracks()) {
        track.stop()
      }
      streamRef.current = null
    }
    if (audioCtxRef.current) {
      void audioCtxRef.current.close().catch(() => {})
      audioCtxRef.current = null
    }
    sustainedFramesRef.current = 0
    setBreathLevel(0)
  }, [])

  useEffect(() => {
    return () => {
      stopListening()
    }
  }, [stopListening])

  const startListening = useCallback(async () => {
    if (
      typeof navigator === 'undefined' ||
      !navigator.mediaDevices ||
      typeof navigator.mediaDevices.getUserMedia !== 'function'
    ) {
      setMicStatus('unsupported')
      return
    }

    const AudioCtx =
      window.AudioContext ||
      (window as unknown as { webkitAudioContext?: typeof AudioContext })
        .webkitAudioContext
    if (!AudioCtx) {
      setMicStatus('unsupported')
      return
    }

    stopListening()
    setMicStatus('requesting')

    // Create and resume AudioContext synchronously inside the user click gesture
    // so Safari/Chrome never keep the AnalyserNode suspended after getUserMedia awaits.
    const audioCtx = new AudioCtx()
    if (audioCtx.state === 'suspended') {
      void audioCtx.resume().catch(() => {})
    }

    try {
      let stream: MediaStream
      try {
        stream = await navigator.mediaDevices.getUserMedia({
          audio: {
            echoCancellation: false,
            noiseSuppression: false,
            autoGainControl: false,
          },
        })
      } catch (constraintErr) {
        if (
          constraintErr instanceof DOMException &&
          (constraintErr.name === 'NotAllowedError' ||
            constraintErr.name === 'PermissionDeniedError' ||
            constraintErr.name === 'NotFoundError' ||
            constraintErr.name === 'DevicesNotFoundError')
        ) {
          throw constraintErr
        }
        // Fallback if device rejects custom audio constraints (OverconstrainedError, etc.)
        stream = await navigator.mediaDevices.getUserMedia({ audio: true })
      }

      if (audioCtx.state === 'suspended') {
        await audioCtx.resume()
      }

      const source = audioCtx.createMediaStreamSource(stream)
      const analyser = audioCtx.createAnalyser()
      analyser.fftSize = 1024
      analyser.smoothingTimeConstant = 0.5
      source.connect(analyser)

      streamRef.current = stream
      audioCtxRef.current = audioCtx
      setMicStatus('listening')

      const timeData = new Float32Array(analyser.fftSize)
      let settledFrames = 0
      let ambientFloor = 0.008

      const sampleLoop = () => {
        if (!streamRef.current) return
        analyser.getFloatTimeDomainData(timeData)

        let sumSq = 0
        let peak = 0
        for (let i = 0; i < timeData.length; i++) {
          const v = timeData[i]
          sumSq += v * v
          const av = Math.abs(v)
          if (av > peak) peak = av
        }
        const rms = Math.sqrt(sumSq / timeData.length)
        settledFrames += 1

        // Ignore initial hardware click / DC settle frames
        if (settledFrames <= 6) {
          ambientFloor = ambientFloor * 0.65 + rms * 0.35
          rafRef.current = window.requestAnimationFrame(sampleLoop)
          return
        }

        const dynamicThreshold = Math.max(0.022, ambientFloor * 2.3 + 0.011)
        const peakThreshold = Math.max(0.085, ambientFloor * 4.5 + 0.025)
        const isBlowFrame = rms >= dynamicThreshold || peak >= peakThreshold

        if (!isBlowFrame) {
          ambientFloor = ambientFloor * 0.96 + rms * 0.04
        }

        const normalized = Math.min(
          1,
          Math.max(0, (rms - ambientFloor * 0.75) / 0.055),
        )
        setBreathLevel(normalized)

        // Respond quickly to sustained breath (~100ms) or a sharp puff (~65ms)
        if (rms >= 0.065 || peak >= 0.22) {
          sustainedFramesRef.current += 2
        } else if (isBlowFrame) {
          sustainedFramesRef.current += 1
        } else {
          sustainedFramesRef.current = Math.max(0, sustainedFramesRef.current - 0.5)
        }

        if (sustainedFramesRef.current >= 6) {
          stopListening()
          setMicStatus('idle')
          onBlowRef.current()
          return
        }

        rafRef.current = window.requestAnimationFrame(sampleLoop)
      }

      rafRef.current = window.requestAnimationFrame(sampleLoop)
    } catch (err) {
      void audioCtx.close().catch(() => {})
      stopListening()
      if (
        err instanceof DOMException &&
        (err.name === 'NotFoundError' || err.name === 'DevicesNotFoundError')
      ) {
        setMicStatus('unsupported')
      } else {
        setMicStatus('denied')
      }
    }
  }, [stopListening])

  const resetMic = useCallback(() => {
    stopListening()
    setMicStatus('idle')
  }, [stopListening])

  return {
    micStatus,
    breathLevel,
    startListening,
    stopListening,
    resetMic,
  }
}
