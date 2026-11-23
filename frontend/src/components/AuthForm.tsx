import { useId, useState, type FormEvent, type ReactNode } from 'react'
import { AuthError, logIn, logInWithGoogle, MIN_PASSWORD_LENGTH, signUp } from '@/services/auth'

export type AuthMode = 'login' | 'signup'

const controlClass =
  'block w-full rounded-md border border-slate-300 bg-white px-3 py-2 text-sm text-slate-900 ' +
  'focus-visible:outline-2 focus-visible:-outline-offset-1 focus-visible:outline-teal-600'

const focusRingClass =
  'focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-teal-600'

interface AuthFormProps {
  mode: AuthMode
  onSwitchMode: () => void
  /** Called after a successful log-in or sign-up. */
  onDone: () => void
}

/** Log in or create an account, with a Google account or an email and password. */
export function AuthForm({ mode, onSwitchMode, onDone }: AuthFormProps) {
  const [email, setEmail] = useState('')
  const [password, setPassword] = useState('')
  const [error, setError] = useState<string | null>(null)
  /** True while an email log-in or sign-up is being checked. */
  const [pending, setPending] = useState(false)
  const errorId = useId()
  const isLogin = mode === 'login'

  function showError(caught: unknown) {
    if (!(caught instanceof AuthError)) console.error(caught)
    setError(caught instanceof AuthError ? caught.message : 'Something went wrong. Try again.')
  }

  async function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault()
    if (pending) return
    setError(null)
    setPending(true)
    try {
      await (isLogin ? logIn : signUp)(email, password)
      onDone()
    } catch (caught) {
      showError(caught)
      setPending(false)
    }
  }

  // Nothing is disabled while Google's window is open. Firebase takes about 10 seconds to notice
  // that someone closed it, so the form stays usable and a second click simply opens a new one.
  async function handleGoogle() {
    setError(null)
    try {
      if (await logInWithGoogle()) onDone()
    } catch (caught) {
      showError(caught)
    }
  }

  // Keep the email when switching between log in and create account; clear the rest.
  function switchMode() {
    setPassword('')
    setError(null)
    onSwitchMode()
  }

  const describedBy = error ? errorId : undefined

  return (
    <div className="mt-4 space-y-4">
      {/* Called straight from the click, because browsers only allow pop-ups opened that way. */}
      <button
        type="button"
        onClick={() => void handleGoogle()}
        disabled={pending}
        className={`flex w-full items-center justify-center gap-3 rounded-md border border-slate-300 bg-white px-3 py-2 text-sm font-medium text-slate-800 hover:bg-slate-50 disabled:cursor-wait disabled:opacity-60 ${focusRingClass}`}
      >
        <GoogleLogo className="size-[18px] shrink-0" />
        Continue with Google
      </button>

      <div className="flex items-center gap-3 text-xs text-slate-500">
        <span aria-hidden="true" className="h-px flex-1 bg-slate-200" />
        or
        <span aria-hidden="true" className="h-px flex-1 bg-slate-200" />
      </div>

      <form noValidate onSubmit={handleSubmit} className="space-y-4">
        <Field label="Email">
          <input
            type="email"
            name="email"
            autoComplete="email"
            autoCapitalize="none"
            spellCheck={false}
            required
            value={email}
            onChange={(event) => setEmail(event.target.value)}
            aria-describedby={describedBy}
            className={controlClass}
          />
        </Field>

        <Field
          label="Password"
          hint={isLogin ? undefined : `At least ${MIN_PASSWORD_LENGTH} characters.`}
        >
          <input
            type="password"
            name="password"
            autoComplete={isLogin ? 'current-password' : 'new-password'}
            required
            value={password}
            onChange={(event) => setPassword(event.target.value)}
            aria-describedby={describedBy}
            className={controlClass}
          />
        </Field>

        {error && (
          <p id={errorId} role="alert" className="text-sm text-red-600">
            {error}
          </p>
        )}

        <button
          type="submit"
          disabled={pending}
          className={`w-full rounded-md bg-slate-900 px-3 py-2 text-sm font-medium text-white hover:bg-slate-800 disabled:cursor-wait disabled:opacity-60 ${focusRingClass}`}
        >
          {isLogin
            ? pending
              ? 'Logging in…'
              : 'Log in'
            : pending
              ? 'Creating account…'
              : 'Create account'}
        </button>

        <p className="text-center text-sm text-slate-600">
          {isLogin ? 'No account yet?' : 'Already have an account?'}{' '}
          <button
            type="button"
            onClick={switchMode}
            disabled={pending}
            className={`rounded-sm font-medium text-teal-700 hover:underline disabled:opacity-60 ${focusRingClass}`}
          >
            {isLogin ? 'Create an account' : 'Log in'}
          </button>
        </p>
      </form>
    </div>
  )
}

function Field({ label, hint, children }: { label: string; hint?: string; children: ReactNode }) {
  return (
    <label className="block">
      <span className="mb-1 block text-sm font-medium text-slate-700">{label}</span>
      {children}
      {hint && <span className="mt-1 block text-xs text-slate-500">{hint}</span>}
    </label>
  )
}

/** Google's "G" mark, in Google's colours as its branding guidelines require. */
function GoogleLogo({ className }: { className?: string }) {
  return (
    <svg viewBox="0 0 48 48" aria-hidden="true" className={className}>
      <path
        fill="#EA4335"
        d="M24 9.5c3.54 0 6.71 1.22 9.21 3.6l6.85-6.85C35.9 2.38 30.47 0 24 0 14.62 0 6.51 5.38 2.56 13.22l7.98 6.19C12.43 13.72 17.74 9.5 24 9.5z"
      />
      <path
        fill="#4285F4"
        d="M46.98 24.55c0-1.57-.15-3.09-.38-4.55H24v9.02h12.94c-.58 2.96-2.26 5.48-4.78 7.18l7.73 6c4.51-4.18 7.09-10.36 7.09-17.65z"
      />
      <path
        fill="#FBBC05"
        d="M10.53 28.59c-.48-1.45-.76-2.99-.76-4.59s.27-3.14.76-4.59l-7.98-6.19C.92 16.46 0 20.12 0 24c0 3.88.92 7.54 2.56 10.78l7.97-6.19z"
      />
      <path
        fill="#34A853"
        d="M24 48c6.48 0 11.93-2.13 15.89-5.81l-7.73-6c-2.15 1.45-4.92 2.3-8.16 2.3-6.26 0-11.57-4.22-13.47-9.91l-7.98 6.19C6.51 42.62 14.62 48 24 48z"
      />
    </svg>
  )
}
