import { useEffect, useId, useRef, useState } from 'react'
import { AuthForm, type AuthMode } from '@/components/AuthForm'
import { useAccount } from '@/hooks/useAccount'
import { logOut } from '@/services/auth'

interface AccountDialogProps {
  /** Called once the dialog has closed, however that happened. */
  onClose: () => void
}

/**
 * The dialog behind the Account button. Signed out, it shows the log-in form first, with a link
 * to create an account. Signed in, it shows which account is signed in.
 *
 * Mounting it opens it. It is the browser's modal <dialog>, which keeps focus inside, closes on
 * Escape, and puts focus back on the Account button when it closes.
 */
export function AccountDialog({ onClose }: AccountDialogProps) {
  const account = useAccount()
  const [mode, setMode] = useState<AuthMode>('login')
  const dialogRef = useRef<HTMLDialogElement>(null)
  const titleId = useId()

  useEffect(() => {
    const dialog = dialogRef.current
    if (dialog && !dialog.open) dialog.showModal()
  }, [])

  // Every way of closing goes through close(), which fires the dialog's close event.
  const close = () => dialogRef.current?.close()

  const title = account ? 'Account' : mode === 'login' ? 'Log in' : 'Create an account'

  return (
    <dialog
      ref={dialogRef}
      aria-labelledby={titleId}
      onClose={onClose}
      className="m-auto w-[calc(100%-2rem)] max-w-sm rounded-xl bg-white text-slate-900 shadow-2xl backdrop:bg-slate-900/60"
    >
      <div className="relative p-6">
        <h2 id={titleId} className="pr-8 text-lg font-semibold">
          {title}
        </h2>

        {account ? (
          <>
            <p className="mt-2 text-sm text-slate-600">
              Signed in as{' '}
              <span className="font-medium break-all text-slate-900">{account.email}</span>
            </p>
            <button
              type="button"
              onClick={() => {
                logOut()
                close()
              }}
              className="mt-5 w-full rounded-md border border-slate-300 px-3 py-2 text-sm font-medium text-slate-700 hover:bg-slate-50 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-teal-600"
            >
              Log out
            </button>
          </>
        ) : (
          <AuthForm
            mode={mode}
            onSwitchMode={() => setMode(mode === 'login' ? 'signup' : 'login')}
            onDone={close}
          />
        )}

        {/* Last in the page order so the dialog focuses the form first. It still shows top right. */}
        <button
          type="button"
          onClick={close}
          aria-label="Close"
          className="absolute top-5 right-5 rounded-md p-1 text-slate-400 hover:bg-slate-100 hover:text-slate-700 focus-visible:outline-2 focus-visible:outline-teal-600"
        >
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
        </button>
      </div>
    </dialog>
  )
}
