import type { ReactNode } from 'react'

import { cx } from '../lib/cx'
import { Footer } from './Footer'
import { TopBar } from './TopBar'
import { Tube } from './Tube'

/**
 * Page shell: a black room, one tube, the status line on top, the footer below.
 * The skip link moves focus without touching the hash (the hash picks the page).
 * `header` / `footer` replace the portfolio examples when the tube is reused.
 */
export function Frame({
  children,
  wide,
  className,
  header,
  footer,
}: {
  children: ReactNode
  wide?: boolean
  className?: string
  header?: ReactNode
  footer?: ReactNode
}) {
  return (
    <div className="flex min-h-svh items-start justify-center bg-void px-2 py-3 sm:items-center sm:px-6 sm:py-3">
      <Tube
        className={cx(
          'w-full !rounded-[var(--radius-tube-sm)] sm:!rounded-[var(--radius-tube)]',
          wide ? 'max-w-[1180px]' : 'max-w-[1000px]',
        )}
        contentClassName="flex flex-col gap-3 px-4 py-4 sm:px-10 sm:py-4 lg:px-14"
      >
        <a
          href="#main"
          onClick={(e) => {
            e.preventDefault()
            document.getElementById('main')?.focus()
          }}
          className="sr-only focus:not-sr-only focus:fixed focus:left-3 focus:top-3 focus:z-50 focus:bg-ph focus:px-3 focus:py-2 focus:text-ph-ink"
        >
          SKIP TO CONTENT
        </a>
        {header ?? <TopBar />}
        <main id="main" tabIndex={-1} className={cx('flex min-w-0 flex-col gap-5 outline-none', className)}>
          {children}
        </main>
        {footer ?? <Footer />}
      </Tube>
    </div>
  )
}
