import type { ReactNode } from 'react'

import { cx } from '../lib/cx'

type Props = {
  href: string
  children: ReactNode
  className?: string
  /** Defaults to true for http(s) links; internal anchors stay in the tab. */
  external?: boolean
}

/** A link drawn as terminal text: dotted underline, bright on hover. */
export function TextLink({ href, children, className, external }: Props) {
  const out = external ?? /^https?:/i.test(href)
  return (
    <a
      href={href}
      className={cx(
        'focus-ring underline decoration-ph-faint decoration-2 underline-offset-4 hover:decoration-ph',
        className,
      )}
      {...(out ? { target: '_blank', rel: 'noreferrer' } : {})}
    >
      {children}
      {out && <span className="sr-only"> (opens in a new tab)</span>}
    </a>
  )
}
