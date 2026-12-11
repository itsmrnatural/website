import Image from "next/image";

/**
 * One picture with an optional caption. With no `src` it draws a flat TODO(owner) tile
 * (see src/config/figures.js), so the layout can be judged before the picture exists.
 *
 * @param {Object} props
 * @param {string} [props.src] - Path under public/, e.g. "/images/me.webp"
 * @param {string} [props.alt] - "" marks the picture as decorative
 * @param {string} [props.caption]
 * @param {string} [props.sizes] - The `sizes` attribute for next/image
 * @param {string} [props.imageClassName] - Classes for the picture box (aspect ratio, min height)
 */
export function Figure({ src, alt = "", caption, sizes, imageClassName = "", className = "" }) {
  return (
    <figure className={`flex min-h-0 flex-col gap-1.5 ${className}`.trim()}>
      <div
        className={`relative overflow-hidden rounded-chip border border-rule bg-surface ${imageClassName}`.trim()}
      >
        {src ? (
          <Image src={src} alt={alt} fill sizes={sizes} className="object-cover" />
        ) : (
          <span
            aria-hidden="true"
            className="absolute inset-0 flex items-center justify-center px-2 text-center font-mono text-meta text-ink-muted"
          >
            TODO
          </span>
        )}
      </div>
      {caption && <figcaption className="text-micro text-ink-muted/85">{caption}</figcaption>}
    </figure>
  );
}
