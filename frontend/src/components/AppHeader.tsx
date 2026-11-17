import { LogoMark } from '@/components/LogoMark'

export function AppHeader() {
  return (
    <header className="bg-slate-900 text-white">
      <div className="flex h-14 items-center gap-3 px-4">
        <LogoMark className="size-8 shrink-0" />
        <h1 className="text-base font-semibold tracking-tight">Hyperspectral Hub</h1>
        <p className="hidden text-sm text-slate-400 md:block">
          One search across hyperspectral archives
        </p>
        <span className="ml-auto shrink-0 rounded-full border border-amber-300/40 bg-amber-300/10 px-2.5 py-1 text-xs font-medium text-amber-200">
          Sample data
        </span>
      </div>
      {/* A strip of spectral colours, from violet to red. */}
      <div
        aria-hidden="true"
        className="h-0.5 bg-[linear-gradient(90deg,#8b5cf6,#3b82f6,#10b981,#eab308,#ef4444)]"
      />
    </header>
  )
}
