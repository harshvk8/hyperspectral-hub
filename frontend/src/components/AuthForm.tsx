import { useId, useState, type FormEvent, type ReactNode } from 'react'
import { AuthError, logIn, MIN_PASSWORD_LENGTH, signUp } from '@/services/auth'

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

/** The log-in form, which also works as the create-account form. */
export function AuthForm({ mode, onSwitchMode, onDone }: AuthFormProps) {
  const [email, setEmail] = useState('')
  const [password, setPassword] = useState('')
  const [error, setError] = useState<string | null>(null)
  const [pending, setPending] = useState(false)
  const errorId = useId()
  const isLogin = mode === 'login'

  async function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault()
    if (pending) return
    setError(null)
    setPending(true)
    try {
      await (isLogin ? logIn : signUp)(email, password)
      onDone()
    } catch (caught) {
      setError(caught instanceof AuthError ? caught.message : 'Something went wrong. Try again.')
      setPending(false)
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
    <form noValidate onSubmit={handleSubmit} className="mt-3 space-y-4">
      <p className="rounded-md bg-amber-50 px-2.5 py-1.5 text-xs text-amber-800">
        Prototype: accounts are saved only in this browser for now, not on a server. Don't use a
        password you use anywhere else.
      </p>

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
