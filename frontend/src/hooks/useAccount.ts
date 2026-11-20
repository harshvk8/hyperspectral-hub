import { useSyncExternalStore } from 'react'
import { getAccount, subscribeToAccount, type Account } from '@/services/auth'

/** The signed-in account, or null. Components re-render when someone logs in or out. */
export function useAccount(): Account | null {
  return useSyncExternalStore(subscribeToAccount, getAccount)
}
