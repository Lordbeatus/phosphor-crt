import { person } from '../content'
import { useTerminal } from '../lib/terminal'
import { TextLink } from './TextLink'

export function Footer() {
  const { openOverlay, openArcade, replayIntro } = useTerminal()
  return (
    <footer className="flex flex-wrap items-center justify-between gap-x-6 gap-y-1 text-body">
      <p className="m-0 tracking-[0.08em]">
        <span aria-hidden="true">{'↳'} </span>
        {person.tagline}
      </p>
      <div className="flex flex-wrap items-center gap-x-4 text-ph-dim">
        <TextLink href={person.kitUrl} className="inline-flex min-h-10 items-center lg:min-h-7">
          {person.version}
        </TextLink>
        <button
          type="button"
          onClick={replayIntro}
          className="focus-ring min-h-10 underline decoration-ph-faint decoration-2 underline-offset-4 hover:decoration-ph lg:min-h-7"
        >
          INTRO
        </button>
        <a href="#styleguide" className="focus-ring inline-flex min-h-10 items-center underline decoration-ph-faint decoration-2 underline-offset-4 hover:decoration-ph lg:min-h-7">
          STYLEGUIDE
        </a>
        <button
          type="button"
          onClick={() => openOverlay('shortcuts')}
          className="focus-ring min-h-10 underline decoration-ph-faint decoration-2 underline-offset-4 hover:decoration-ph lg:min-h-7"
        >
          SHORTCUTS [?]
        </button>
        <button
          type="button"
          onClick={() => openArcade()}
          aria-label="Insert coin: open the arcade"
          className="focus-ring min-h-10 underline decoration-ph-faint decoration-2 underline-offset-4 hover:decoration-ph lg:min-h-7"
        >
          COIN
        </button>
      </div>
    </footer>
  )
}
