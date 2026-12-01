import { useCallback, useEffect, useRef, useState } from 'react'

import { Arcade } from './components/Arcade'
import { CrtIntro } from './components/CrtIntro'
import { ShortcutsOverlay } from './components/Overlays'
import { Toast } from './components/Toast'
import { isTypingTarget, overlayOpen } from './lib/motion'
import { TerminalProvider, useTerminal } from './lib/terminal'
import { Home } from './pages/Home'
import { Styleguide } from './pages/Styleguide'

const KONAMI = ['arrowup', 'arrowup', 'arrowdown', 'arrowdown', 'arrowleft', 'arrowright', 'arrowleft', 'arrowright', 'b', 'a']

/** Display keys that work everywhere: colour, effects, shortcuts and a cheat. */
function GlobalKeys() {
  const { cyclePhosphor, fx, setFx, openOverlay, openArcade, notify } = useTerminal()
  const seq = useRef<string[]>([])
  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if (overlayOpen() || isTypingTarget(e)) return
      const k = e.key.toLowerCase()
      seq.current = [...seq.current, k].slice(-KONAMI.length)
      if (seq.current.join() === KONAMI.join()) {
        seq.current = []
        notify('CHEAT CODE ACCEPTED')
        openArcade('snake')
        return
      }
      if (k === 'c') cyclePhosphor()
      else if (k === 'f') setFx(!fx)
      else if (e.key === '?') openOverlay('shortcuts')
    }
    window.addEventListener('keydown', onKey)
    return () => window.removeEventListener('keydown', onKey)
  }, [cyclePhosphor, fx, setFx, openOverlay, openArcade, notify])
  return null
}

/**
 * Tiny hash router, so the site stays a static folder. "" is the portfolio and
 * "#styleguide" is the component gallery. Anything else falls back to the
 * portfolio, which keeps the skip link and stale links safe.
 */
function useHashRoute() {
  const [route, setRoute] = useState(() => window.location.hash.replace('#', '').toLowerCase())
  useEffect(() => {
    const onHash = () => setRoute(window.location.hash.replace('#', '').toLowerCase())
    window.addEventListener('hashchange', onHash)
    return () => window.removeEventListener('hashchange', onHash)
  }, [])
  useEffect(() => {
    window.scrollTo(0, 0)
  }, [route])
  return route
}

/** The intro plays once per tab, and is easy to bypass while working on the site. */
function shouldAutoIntro() {
  if (new URLSearchParams(window.location.search).has('nointro')) return false
  try {
    return sessionStorage.getItem('phosphor.intro') !== '1'
  } catch {
    return false
  }
}

function Shell({ route }: { route: string }) {
  const { introNonce } = useTerminal()
  // Reduced motion still gets the intro, but CrtIntro renders it as a static
  // screen with an ENTER SITE button instead of a camera push.
  const [showIntro, setShowIntro] = useState(shouldAutoIntro)

  useEffect(() => {
    if (introNonce > 0) setShowIntro(true)
  }, [introNonce])

  const finishIntro = useCallback(() => {
    try {
      sessionStorage.setItem('phosphor.intro', '1')
    } catch {
      /* private mode: the next load simply shows it again */
    }
    setShowIntro(false)
    requestAnimationFrame(() => document.getElementById('main')?.focus())
  }, [])

  return (
    <>
      <div inert={showIntro} aria-hidden={showIntro || undefined}>
        <GlobalKeys />
        {route === 'styleguide' ? <Styleguide /> : <Home />}
        <ShortcutsOverlay />
        <Toast />
      </div>
      <Arcade />
      {showIntro && <CrtIntro onDone={finishIntro} />}
    </>
  )
}

export function App() {
  const route = useHashRoute()
  return (
    <TerminalProvider>
      <Shell route={route} />
    </TerminalProvider>
  )
}
