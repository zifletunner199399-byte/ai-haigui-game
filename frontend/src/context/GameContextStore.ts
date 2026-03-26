import { createContext, useContext } from 'react'
import type { TMessage, TStory } from '../types'

type TGameContextValue = {
  story: TStory
  messages: TMessage[]
}

export const GameContext = createContext<TGameContextValue | null>(null)

export function useGameContext(): TGameContextValue {
  const value = useContext(GameContext)
  if (!value) throw new Error('useGameContext must be used within GameProvider')
  return value
}

