import { useState, type ReactNode } from 'react'

interface ScenePreviewProps {
  /** The archive's preview image; null or missing when the scene has none. */
  url: string | null | undefined
  /** What the image shows, for screen readers. */
  alt: string
}

/**
 * The archive's colour preview of a scene, loaded straight from the archive. It is rendered only
 * in an opened card, so a search downloads no images: each one is about 2 MB.
 */
export function ScenePreview({ url, alt }: ScenePreviewProps) {
  if (!url) {
    return (
      <Frame>
        <Notice>
          <ImageIcon />
          <p className="mt-1">No preview image for this scene</p>
        </Notice>
      </Frame>
    )
  }
  // A new key starts a new image from the loading state.
  return <PreviewImage key={url} url={url} alt={alt} />
}

function PreviewImage({ url, alt }: { url: string; alt: string }) {
  const [status, setStatus] = useState<'loading' | 'loaded' | 'failed'>('loading')

  return (
    <figure>
      <Frame>
        {/* Kept in place while loading (hidden with opacity), so the browser still fetches it. */}
        <img
          src={url}
          alt={alt}
          loading="lazy"
          decoding="async"
          onLoad={() => setStatus('loaded')}
          onError={() => setStatus('failed')}
          className={`absolute inset-0 size-full object-contain transition-opacity motion-reduce:transition-none ${
            status === 'loaded' ? 'opacity-100' : 'opacity-0'
          }`}
        />
        {status === 'loading' && (
          <Notice>
            <span
              aria-hidden="true"
              className="mx-auto block size-5 animate-spin rounded-full border-2 border-slate-500 border-t-slate-200 motion-reduce:animate-none"
            />
            <p role="status" className="mt-2">
              Loading preview…
            </p>
          </Notice>
        )}
        {status === 'failed' && (
          <Notice>
            <ImageIcon />
            <p className="mt-1">Couldn't load the preview image. Try again later.</p>
          </Notice>
        )}
      </Frame>
      {status === 'loaded' && (
        <figcaption className="mt-1.5 text-xs text-slate-500">
          As the sensor saw it, so north may not be up. Black areas have no data.
        </figcaption>
      )}
    </figure>
  )
}

/** A dark box of fixed shape, so the card doesn't jump when the image arrives. */
function Frame({ children }: { children: ReactNode }) {
  return (
    <div className="relative grid aspect-square max-h-72 w-full place-items-center overflow-hidden rounded-md bg-slate-900">
      {children}
    </div>
  )
}

function Notice({ children }: { children: ReactNode }) {
  return <div className="relative px-4 text-center text-xs text-slate-300">{children}</div>
}

function ImageIcon() {
  return (
    <svg
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth="1.5"
      strokeLinecap="round"
      strokeLinejoin="round"
      aria-hidden="true"
      className="mx-auto size-6"
    >
      <rect x="3" y="4" width="18" height="16" rx="2" />
      <circle cx="9" cy="10" r="1.5" />
      <path d="m3 17 5-5 4 4 3-3 6 6" />
    </svg>
  )
}
