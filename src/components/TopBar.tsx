import { person } from '../content'

/** Status line across the top of the tube. */
export function TopBar() {
  return (
    <header className="flex flex-wrap items-center justify-between gap-x-6 gap-y-1 text-lead">
      <a href="#" className="focus-ring inline-flex min-h-10 items-center !no-underline hover:text-ph-dim lg:min-h-8">
        <span aria-hidden="true">{'↗'}</span>
        {person.name} / <span className="ml-2">{person.status}</span>
      </a>
      <a
        href={person.domainUrl}
        target="_blank"
        rel="noreferrer"
        className="focus-ring inline-flex min-h-10 items-center gap-1 hover:underline lg:min-h-8"
      >
        {person.domain} <span aria-hidden="true">{'↗'}</span>
        <span className="sr-only">(opens in a new tab)</span>
      </a>
    </header>
  )
}
