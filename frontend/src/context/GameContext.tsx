import type { ReactNode } from 'react'
import type { TMessage, TStory } from '../types'
import { GameContext } from './GameContextStore'

type TGameProviderProps = {
  story: TStory
  messages: TMessage[]
  children: ReactNode
}

// 仅导出组件，避免触发 react-refresh/only-export-components 规则。
export default function GameProvider({
  story,
  messages,
  children,
}: TGameProviderProps) {
  return (
    <GameContext.Provider value={{ story, messages }}>
      {children}
    </GameContext.Provider>
  )
}

