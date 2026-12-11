import { Component, type ErrorInfo, type ReactNode } from 'react'

interface SceneErrorBoundaryProps {
  children: ReactNode
  fallbackLabel?: string
  onContinue?: () => void
}

interface SceneErrorBoundaryState {
  hasError: boolean
}

/**
 * Graceful error boundary for 3D WebGL screens so unsupported GPUs or
 * unexpected runtime issues never crash the birthday journey.
 */
export class SceneErrorBoundary extends Component<
  SceneErrorBoundaryProps,
  SceneErrorBoundaryState
> {
  state: SceneErrorBoundaryState = { hasError: false }

  static getDerivedStateFromError(): SceneErrorBoundaryState {
    return { hasError: true }
  }

  componentDidCatch(_error: Error, _info: ErrorInfo) {
    // Handled gracefully via fallback UI
  }

  render() {
    if (this.state.hasError) {
      return (
        <div className="relative z-20 flex min-h-dvh w-full items-center justify-center px-4 text-center">
          <div className="w-full max-w-md rounded-3xl border border-cyan-200/25 bg-slate-950/60 p-7 text-cyan-50 shadow-[0_24px_80px_rgba(14,165,233,0.28)] backdrop-blur-2xl">
            <div className="text-4xl" aria-hidden="true">
              💙
            </div>
            <h2 className="mt-3 font-serif text-xl font-semibold text-sky-50">
              {this.props.fallbackLabel ?? '3D Scene Temporarily Unavailable'}
            </h2>
            <p className="mt-2 text-sm text-cyan-100/80">
              Your browser had trouble rendering this 3D view. You can retry or continue your journey smoothly.
            </p>
            <div className="mt-5 flex flex-wrap justify-center gap-3">
              <button
                type="button"
                onClick={() => this.setState({ hasError: false })}
                className="cursor-pointer rounded-full border border-cyan-300/35 bg-cyan-500/15 px-4 py-2 text-xs font-medium text-cyan-100 hover:bg-cyan-400/25"
              >
                Retry 3D View
              </button>
              {this.props.onContinue && (
                <button
                  type="button"
                  onClick={this.props.onContinue}
                  className="cursor-pointer rounded-full bg-gradient-to-r from-sky-400 via-cyan-300 to-blue-400 px-5 py-2 text-xs font-semibold text-slate-950"
                >
                  Continue Experience →
                </button>
              )}
            </div>
          </div>
        </div>
      )
    }

    return this.props.children
  }
}
