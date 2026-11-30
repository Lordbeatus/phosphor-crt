import { useEffect, useState } from 'react'

import { ShortcutsOverlay } from './components/Overlays'
import { Toast } from './components/Toast'
import { isTypingTarget, overlayOpen } from './lib/motion'
import { TerminalProvider, useTerminal } from './lib/terminal'
import { Home } from './pages/Home'
import { Styleguide } from './pages/Styleguide'

/** Display keys that work everywhere: colour, effects, the shortcut list. */
function GlobalKeys() {
  const { cyclePhosphor, fx, setFx, openOverlay } = useTerminal()
  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if (overlayOpen() || isTypingTarget(e)) return
      const k = e.key.toLowerCase()
      if (k === 'c') cyclePhosphor()
      else if (k === 'f') setFx(!fx)
      else if (e.key === '?') openOverlay('shortcuts')
    }
    window.addEventListener('keydown', onKey)
    return () => window.removeEventListener('keydown', onKey)
  }, [cyclePhosphor, fx, setFx, openOverlay])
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

export function App() {
  const route = useHashRoute()
  return (
    <TerminalProvider>
      <GlobalKeys />
      {route === 'styleguide' ? <Styleguide /> : <Home />}
      <ShortcutsOverlay />
      <Toast />
    </TerminalProvider>
  )
}
