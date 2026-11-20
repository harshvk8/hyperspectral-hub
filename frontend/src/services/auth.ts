/**
 * Accounts, kept in this browser until the Python backend exists.
 *
 * Like the sample data behind `searchObservations`, this is a stand-in so the interface can be
 * built first. It is not real security: anyone using this browser can read or change what it
 * stores. Passwords are only ever stored as salted, slow hashes, never as typed.
 *
 * To connect the backend, replace the bodies of `signUp`, `logIn` and `logOut` with requests to
 * it, and let the server keep the session in a cookie instead of localStorage. The rest of the
 * interface only uses the exports below.
 */

export interface Account {
  readonly email: string
}

/** A failure whose message is written for the person using the app. */
export class AuthError extends Error {}

export const MIN_PASSWORD_LENGTH = 8

const ACCOUNTS_KEY = 'hyperspectral-hub:accounts'
const SESSION_KEY = 'hyperspectral-hub:session'
const HASH_ITERATIONS = 600_000
const EMAIL_PATTERN = /^[^\s@]+@[^\s@]+\.[^\s@]+$/

/** What is kept per account: a random salt and the password's hash, both in base64. */
interface StoredPassword {
  salt: string
  hash: string
}

let current: Account | null = readSession()
const listeners = new Set<() => void>()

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
export async function signUp(email: string, password: string): Promise<Account> {
  const key = normalizeEmail(email)
  if (password.length < MIN_PASSWORD_LENGTH) {
    throw new AuthError(`Use at least ${MIN_PASSWORD_LENGTH} characters for your password.`)
  }
  if (findPassword(key)) {
    throw new AuthError('An account with this email already exists. Log in instead.')
  }
  const salt = crypto.getRandomValues(new Uint8Array(16))
  const stored: StoredPassword = { salt: toBase64(salt), hash: await hashPassword(password, salt) }
  write(ACCOUNTS_KEY, JSON.stringify({ ...readAccounts(), [key]: stored }))
  return startSession(key)
}

export async function logIn(email: string, password: string): Promise<Account> {
  const key = normalizeEmail(email)
  if (password === '') throw new AuthError('Enter your password.')
  const stored = findPassword(key)
  if (!stored || (await hashPassword(password, fromBase64(stored.salt))) !== stored.hash) {
    throw new AuthError('Wrong email or password.')
  }
  return startSession(key)
}

export function logOut(): void {
  try {
    localStorage.removeItem(SESSION_KEY)
  } catch {
    // Storage is blocked, so there is no saved session to remove.
  }
  setCurrent(null)
}

function startSession(email: string): Account {
  write(SESSION_KEY, email)
  const account = { email }
  setCurrent(account)
  return account
}

function setCurrent(account: Account | null): void {
  current = account
  listeners.forEach((listener) => listener())
}

function readSession(): Account | null {
  const email = read(SESSION_KEY)
  return email ? { email } : null
}

function normalizeEmail(email: string): string {
  const normalized = email.trim().toLowerCase()
  if (!EMAIL_PATTERN.test(normalized)) throw new AuthError('Enter a valid email address.')
  return normalized
}

function findPassword(email: string): StoredPassword | undefined {
  const accounts = readAccounts()
  return Object.hasOwn(accounts, email) ? accounts[email] : undefined
}

function readAccounts(): Record<string, StoredPassword> {
  try {
    const parsed: unknown = JSON.parse(read(ACCOUNTS_KEY) ?? '{}')
    return typeof parsed === 'object' && parsed !== null
      ? (parsed as Record<string, StoredPassword>)
      : {}
  } catch {
    return {}
  }
}

function read(key: string): string | null {
  try {
    return localStorage.getItem(key)
  } catch {
    return null // Storage can be blocked, for example by privacy settings.
  }
}

function write(key: string, value: string): void {
  try {
    localStorage.setItem(key, value)
  } catch {
    throw new AuthError('This browser is blocking site storage, so accounts cannot be saved.')
  }
}

/** PBKDF2 with SHA-256: salted and deliberately slow, so the stored hash is hard to reverse. */
async function hashPassword(password: string, salt: Uint8Array<ArrayBuffer>): Promise<string> {
  // Browsers only provide crypto.subtle on secure pages: https, or http://localhost.
  if (!crypto.subtle) {
    throw new AuthError('Accounts only work on a secure page (https or localhost).')
  }
  const material = await crypto.subtle.importKey(
    'raw',
    new TextEncoder().encode(password),
    'PBKDF2',
    false,
    ['deriveBits'],
  )
  const bits = await crypto.subtle.deriveBits(
    { name: 'PBKDF2', hash: 'SHA-256', salt, iterations: HASH_ITERATIONS },
    material,
    256,
  )
  return toBase64(new Uint8Array(bits))
}

function toBase64(bytes: Uint8Array): string {
  return btoa(String.fromCharCode(...bytes))
}

function fromBase64(text: string): Uint8Array<ArrayBuffer> {
  return Uint8Array.from(atob(text), (char) => char.charCodeAt(0))
}
