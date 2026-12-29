import { useState } from 'react'
import { AccountDialog } from '@/components/AccountDialog'
import { useAccount } from '@/hooks/useAccount'

/** The button in the top-right corner. A green dot shows when someone is signed in. */
export function AccountButton() {
  const account = useAccount()
  const [open, setOpen] = useState(false)

  return (
    <>
      <button
        type="button"
        aria-haspopup="dialog"
        onClick={() => setOpen(true)}
        className="inline-flex items-center gap-2 rounded-md border border-white/20 px-3 py-1.5 text-sm font-medium text-white hover:bg-white/10 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-teal-400"
      >
        <span className="relative">
          <svg
            viewBox="0 0 20 20"
            fill="none"
            stroke="currentColor"
            strokeWidth={1.6}
            strokeLinecap="round"
            aria-hidden="true"
            className="size-4"
          >
            <circle cx="10" cy="7" r="3.25" />
            <path d="M3.75 16.5c.9-2.9 3.3-4.5 6.25-4.5s5.35 1.6 6.25 4.5" />
          </svg>
          {account && (
            <span
              aria-hidden="true"
              className="absolute -top-0.5 -right-0.5 size-2 rounded-full bg-emerald-400 ring-2 ring-slate-900"
            />
          )}
        </span>
        Account
        {account && <span className="sr-only"> (signed in)</span>}
      </button>
      {open && <AccountDialog onClose={() => setOpen(false)} />}
    </>
  )
}
