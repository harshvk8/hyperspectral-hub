/** Five bars of different heights in spectral colours: a stylised spectrum. */
export function LogoMark({ className }: { className?: string }) {
  return (
    <svg viewBox="0 0 32 32" aria-hidden="true" className={className}>
      <rect width="32" height="32" rx="8" fill="#1e293b" />
      <rect x="5" y="17" width="3" height="8" rx="1.5" fill="#8b5cf6" />
      <rect x="9.75" y="12" width="3" height="13" rx="1.5" fill="#3b82f6" />
      <rect x="14.5" y="7" width="3" height="18" rx="1.5" fill="#10b981" />
      <rect x="19.25" y="11" width="3" height="14" rx="1.5" fill="#eab308" />
      <rect x="24" y="15" width="3" height="10" rx="1.5" fill="#ef4444" />
    </svg>
  )
}
