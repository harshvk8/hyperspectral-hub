/**
 * Accounts, through Firebase Authentication: an email and password, or a Google account.
 *
 * The Firebase project's web settings come from `.env.local` (see `.env.example`). Firebase
 * designs them to be public: they only say which project to use, and Firebase checks every
 * sign-in on its own servers. Without them the rest of the app still works, and signing in
 * explains that accounts are not set up.
 *
 * The rest of the interface only uses the exports below.
 */
import { FirebaseError, initializeApp } from 'firebase/app'
import {
  createUserWithEmailAndPassword,
  getAuth,
  GoogleAuthProvider,
  onAuthStateChanged,
  signInWithEmailAndPassword,
  signInWithPopup,
  signOut,
  type Auth,
  type User,
} from 'firebase/auth'

export interface Account {
  readonly email: string
}

/** A failure whose message is written for the person using the app. */
export class AuthError extends Error {}

export const MIN_PASSWORD_LENGTH = 8

const EMAIL_PATTERN = /^[^\s@]+@[^\s@]+\.[^\s@]+$/

const WRONG_CREDENTIALS =
  'Wrong email or password. If you signed up with Google, use Continue with Google.'

/** Messages for the Firebase errors a person can run into. Any other error is unexpected. */
const MESSAGES: Record<string, string> = {
  'auth/email-already-in-use': 'An account with this email already exists. Log in instead.',
  'auth/invalid-credential': WRONG_CREDENTIALS,
  'auth/wrong-password': WRONG_CREDENTIALS,
  'auth/user-not-found': WRONG_CREDENTIALS,
  'auth/invalid-email': 'Enter a valid email address.',
  'auth/weak-password': `Use at least ${MIN_PASSWORD_LENGTH} characters for your password.`,
  'auth/user-disabled': 'This account has been turned off.',
  'auth/too-many-requests': 'Too many attempts. Wait a few minutes, then try again.',
  'auth/network-request-failed':
    "Can't reach the sign-in service. Check your internet connection and try again.",
  'auth/popup-blocked':
    'Your browser blocked the Google window. Allow pop-ups for this site, then try again.',
  'auth/account-exists-with-different-credential':
    'This email already has an account. Log in with your email and password instead.',
  'auth/operation-not-allowed': "This way of signing in isn't switched on in the Firebase project.",
  'auth/unauthorized-domain':
    "This site's address isn't in the Firebase project's list of authorized domains.",
}

const config = {
  apiKey: import.meta.env.VITE_FIREBASE_API_KEY,
  authDomain: import.meta.env.VITE_FIREBASE_AUTH_DOMAIN,
  projectId: import.meta.env.VITE_FIREBASE_PROJECT_ID,
  appId: import.meta.env.VITE_FIREBASE_APP_ID,
}

/** Null when this copy of the app has no Firebase settings. */
const auth: Auth | null = Object.values(config).every(Boolean)
  ? getAuth(initializeApp(config))
  : null

let current: Account | null = null
const listeners = new Set<() => void>()

// Firebase remembers who is signed in, and reports it here shortly after the page loads, then
// again after every log-in and log-out.
if (auth) {
  onAuthStateChanged(auth, (user) => {
    current = user ? toAccount(user) : null
    listeners.forEach((listener) => listener())
  })
}

/** The signed-in account, or null. Returns the same object until someone logs in or out. */
export function getAccount(): Account | null {
  return current
}

/** Calls `listener` whenever someone logs in or out. Returns a function that stops it. */
export function subscribeToAccount(listener: () => void): () => void {
  listeners.add(listener)
  return () => {
    listeners.delete(listener)
  }
}

/** Creates an account and signs into it. */
export async function signUp(email: string, password: string): Promise<void> {
  const address = checkEmail(email)
  if (password.length < MIN_PASSWORD_LENGTH) {
    throw new AuthError(`Use at least ${MIN_PASSWORD_LENGTH} characters for your password.`)
  }
  try {
    await createUserWithEmailAndPassword(requireAuth(), address, password)
  } catch (error) {
    throw toAuthError(error)
  }
}

export async function logIn(email: string, password: string): Promise<void> {
  const address = checkEmail(email)
  if (password === '') throw new AuthError('Enter your password.')
  try {
    await signInWithEmailAndPassword(requireAuth(), address, password)
  } catch (error) {
    throw toAuthError(error)
  }
}

/**
 * Signs in with a Google account in a pop-up window, creating the account on first use.
 * Returns false if the person closed the window without signing in.
 *
 * A pop-up rather than a redirect: redirect sign-in breaks in browsers that block third-party
 * storage, unless the site is served from Firebase Hosting.
 */
export async function logInWithGoogle(): Promise<boolean> {
  try {
    await signInWithPopup(requireAuth(), new GoogleAuthProvider())
    return true
  } catch (error) {
    if (hasCode(error, 'auth/popup-closed-by-user') || hasCode(error, 'auth/cancelled-popup-request')) {
      return false
    }
    throw toAuthError(error)
  }
}

export async function logOut(): Promise<void> {
  if (auth) await signOut(auth)
}

function requireAuth(): Auth {
  if (!auth) {
    throw new AuthError("Accounts aren't set up in this copy of the app: its Firebase settings are missing.")
  }
  return auth
}

function checkEmail(email: string): string {
  const address = email.trim().toLowerCase()
  if (!EMAIL_PATTERN.test(address)) throw new AuthError('Enter a valid email address.')
  return address
}

function toAccount(user: User): Account {
  return { email: user.email ?? user.displayName ?? '' }
}

function hasCode(error: unknown, code: string): boolean {
  return error instanceof FirebaseError && error.code === code
}

/** Turns a Firebase error a person can fix into an AuthError. Other errors pass through. */
function toAuthError(error: unknown): unknown {
  if (error instanceof FirebaseError && Object.hasOwn(MESSAGES, error.code)) {
    return new AuthError(MESSAGES[error.code])
  }
  return error
}
