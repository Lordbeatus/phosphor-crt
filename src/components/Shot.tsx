import { asset } from '../lib/assets'
import { cx } from '../lib/cx'

/**
 * A project screen inside a little glass frame. The images in public/images are
 * placeholders: swap them for real screenshots of the same 3:2 shape and drop
 * the placeholder note from the project content. The frame itself carries no
 * portfolio copy.
 */
export function Shot({
  src,
  alt,
  label,
  note,
  className,
  eager,
}: {
  src: string
  alt: string
  label: string
  note?: string
  className?: string
  eager?: boolean
}) {
  return (
    <figure className={cx('shot m-0', className)}>
      <div className="shot-media">
        <img
          src={asset(src)}
          alt={alt}
          width={1248}
          height={832}
          loading={eager ? 'eager' : 'lazy'}
          decoding="async"
          className="shot-img"
        />
        <span className="shot-scan" aria-hidden="true" />
      </div>
      <figcaption className="shot-cap">
        <span>{label}</span>
        {note && <span>{note}</span>}
      </figcaption>
    </figure>
  )
}
