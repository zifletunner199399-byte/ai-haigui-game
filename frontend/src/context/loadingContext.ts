import { createContext } from 'react'

export type TLoadingState = {
  active: boolean
  label: string
}

export type TLoadingContextValue = {
  state: TLoadingState
  setLoading: (active: boolean, label?: string) => void
}

export const LoadingContext = createContext<TLoadingContextValue | null>(null)
