import { lazy, Suspense, useCallback, useEffect, useRef, useState } from 'react'
import { createPortal } from 'react-dom'

import { BOOT_MS, READY_TIMEOUT_MS, ZOOM_MS } from '../lib/crtTiming'
import { useReducedMotion } from '../lib/motion'

// Three.js and the model wait for the intro, so the rest of the site never pays
// for the renderer (and returning visitors never download it at all).
const CrtModel = lazy(() => import('./CrtModel').then((m) => ({ default: m.CrtModel })))

/**
 * The intro: the glTF CRT from public/models, powering on and booting the
 * portfolio on its glass, then a camera push through the warped screen. The
 * model is the only television; there is no CSS fallback TV. If it cannot
 * load, the intro gets out of the way and opens the site.
 */
export function CrtIntro({ onDone }: { onDone: () => void }) {
  const reduced = useReducedMotion()
  const [phase, setPhase] = useState<'boot' | 'zoom'>('boot')
  const [modelMode, setModelMode] = useState<'waiting' | 'on' | 'off'>('waiting')
  const doneRef = useRef(onDone)
  doneRef.current = onDone
  const finished = useRef(false)
  const skipRef = useRef<HTMLButtonElement>(null)

  const finish = useCallback(() => {
    if (finished.current) return
    finished.current = true
    doneRef.current()
  }, [])

  const handleModelReady = useCallback(() => {
    setModelMode('on')
  }, [])

  const handleModelError = useCallback(() => {
    setModelMode('off')
    finish()
  }, [finish])

  useEffect(() => {
    const previousOverflow = document.body.style.overflow
    document.body.style.overflow = 'hidden'
    skipRef.current?.focus({ preventScroll: true })
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Tab') {
        e.preventDefault()
        skipRef.current?.focus({ preventScroll: true })
        return
      }
      if (e.key === 'Escape') {
        e.preventDefault()
        finish()
      }
    }
    document.addEventListener('keydown', onKey)

    let bootTimer = 0
    let finishTimer = 0
    let onVisible: (() => void) | null = null
    // Start the boot/zoom clock when the model's first frame is actually up, so
    // a slower download does not eat the power-on or the screen's UI.
    if (!reduced && modelMode === 'on') {
      const start = () => {
        bootTimer = window.setTimeout(() => setPhase('zoom'), BOOT_MS)
        finishTimer = window.setTimeout(finish, BOOT_MS + ZOOM_MS)
      }
      if (document.hidden) {
        // A tab opened in the background (cmd-click, a restored session) must
        // not spend the intro unseen: the clock starts when it is on screen.
        const onShown = () => {
          if (document.hidden) return
          document.removeEventListener('visibilitychange', onShown)
          onVisible = null
          start()
        }
        onVisible = onShown
        document.addEventListener('visibilitychange', onShown)
      } else {
        start()
      }
    }

    return () => {
      document.body.style.overflow = previousOverflow
      document.removeEventListener('keydown', onKey)
      if (onVisible) document.removeEventListener('visibilitychange', onVisible)
      window.clearTimeout(bootTimer)
      window.clearTimeout(finishTimer)
    }
  }, [finish, reduced, modelMode])

  // A model that never reports a frame (a stalled download, a lost WebGL
  // context) must not strand the intro on an empty room: open the site. The
  // deadline only runs while the page is on screen, so a tab waiting in the
  // background keeps its intro for when it is opened.
  useEffect(() => {
    if (reduced || modelMode !== 'waiting') return
    let timer = 0
    const arm = () => {
      if (document.hidden) return
      timer = window.setTimeout(finish, READY_TIMEOUT_MS)
    }
    const onVisibility = () => {
      window.clearTimeout(timer)
      arm()
    }
    arm()
    document.addEventListener('visibilitychange', onVisibility)
    return () => {
      window.clearTimeout(timer)
      document.removeEventListener('visibilitychange', onVisibility)
    }
  }, [finish, reduced, modelMode])

  return createPortal(
    <div
      className={`crt-intro ${phase === 'zoom' ? 'is-zooming' : ''} ${modelMode === 'on' ? 'is-model' : ''}`}
      role="dialog"
      aria-modal="true"
      aria-label="Phosphor CRT intro"
    >
      <div className="crt-room" aria-hidden="true">
        <div className="crt-floor" />
        <div className="crt-haze" />
      </div>

      {modelMode !== 'off' && (
        <Suspense fallback={null}>
          <CrtModel
            phase={phase}
            staticMode={reduced}
            onReady={handleModelReady}
            onError={handleModelError}
          />
        </Suspense>
      )}

      <p className="crt-caption">
        <span aria-hidden="true">{'\u25cf'}</span>{' '}
        {reduced ? 'PHOSPHOR MODEL 84 / READY' : 'PHOSPHOR MODEL 84 / WARMING THE TUBE'}
      </p>

      <button ref={skipRef} type="button" onClick={finish} className="crt-skip focus-ring">
        {reduced ? 'ENTER SITE [ESC]' : 'SKIP INTRO [ESC]'}
      </button>

      <p className="sr-only" role="status">
        {reduced
          ? 'A 3D CRT television shows the portfolio. Press Escape to enter the site.'
          : 'A 3D CRT television powers on and boots the portfolio, then zooms into its screen. Press Escape to skip.'}
      </p>
      <div className="crt-flash" aria-hidden="true" />
    </div>,
    document.body,
  )
}
