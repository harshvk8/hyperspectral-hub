import { AccountButton } from '@/components/AccountButton'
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
        <div className="ml-auto shrink-0">
          <AccountButton />
        </div>
      </div>
      {/* A strip of spectral colours, from violet to red. */}
      <div
        aria-hidden="true"
        className="h-0.5 bg-[linear-gradient(90deg,#8b5cf6,#3b82f6,#10b981,#eab308,#ef4444)]"
      />
    </header>
  )
}
