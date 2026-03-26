export type TRole = 'user' | 'assistant'

export type TMessage = {
  id: string
  role: TRole
  content: string
  timestamp: number
}

