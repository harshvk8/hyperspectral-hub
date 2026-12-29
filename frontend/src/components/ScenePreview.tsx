import { useEffect, useRef, useState, type ReactNode } from 'react'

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
  const [enlarged, setEnlarged] = useState(false)
  const loaded = status === 'loaded'

  return (
    <figure>
      <Frame>
        <button
          type="button"
          onClick={() => setEnlarged(true)}
          disabled={!loaded}
          aria-label="Enlarge the preview image"
          className="absolute inset-0 size-full p-0 enabled:cursor-zoom-in focus-visible:outline-2 focus-visible:-outline-offset-2 focus-visible:outline-teal-400"
        >
          {/* Kept in place while loading (hidden with opacity), so the browser still fetches it. */}
          <img
            src={url}
            alt={alt}
            loading="lazy"
            decoding="async"
            onLoad={() => setStatus('loaded')}
            onError={() => setStatus('failed')}
            className={`size-full object-contain transition-opacity motion-reduce:transition-none ${
              loaded ? 'opacity-100' : 'opacity-0'
            }`}
          />
          {loaded && (
            <span className="absolute right-2 bottom-2 rounded-md bg-slate-900/70 p-1.5 text-white">
              <EnlargeIcon />
            </span>
          )}
        </button>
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
      {loaded && (
        <figcaption className="mt-1.5 text-xs text-slate-500">
          As the sensor saw it, so north may not be up. Black areas have no data. Click it to
          enlarge.
        </figcaption>
      )}
      {enlarged && <EnlargedPreview url={url} alt={alt} onClose={() => setEnlarged(false)} />}
    </figure>
  )
}

/** The preview image at full size, over a dark backdrop, closed with Escape or the cross button. */
function EnlargedPreview({ url, alt, onClose }: { url: string; alt: string; onClose: () => void }) {
  const dialogRef = useRef<HTMLDialogElement>(null)

  useEffect(() => {
    const dialog = dialogRef.current
    if (dialog && !dialog.open) dialog.showModal()
  }, [])

  const close = () => dialogRef.current?.close()

  return (
    <dialog
      ref={dialogRef}
      aria-label={alt}
      onClose={onClose}
      className="m-auto max-h-[90vh] max-w-[90vw] bg-transparent backdrop:bg-slate-950/80"
    >
      <div className="relative">
        <img src={url} alt={alt} className="max-h-[90vh] max-w-[90vw] rounded-md object-contain" />
        <button
          type="button"
          onClick={close}
          aria-label="Close"
          className="absolute top-3 right-3 rounded-full bg-slate-900/70 p-1.5 text-white hover:bg-slate-900 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-teal-400"
        >
          <CloseIcon />
        </button>
      </div>
    </dialog>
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

function EnlargeIcon() {
  return (
    <svg
      viewBox="0 0 20 20"
      fill="none"
      stroke="currentColor"
      strokeWidth="1.6"
      strokeLinecap="round"
      strokeLinejoin="round"
      aria-hidden="true"
      className="size-4"
    >
      <path d="M8 3H3v5M12 17h5v-5M3 3l6 6M17 17l-6-6" />
    </svg>
  )
}

function CloseIcon() {
  return (
    <svg
      viewBox="0 0 20 20"
      fill="none"
      stroke="currentColor"
      strokeWidth={1.8}
      strokeLinecap="round"
      aria-hidden="true"
      className="size-5"
    >
      <path d="M5 5l10 10M15 5L5 15" />
    </svg>
  )
}
