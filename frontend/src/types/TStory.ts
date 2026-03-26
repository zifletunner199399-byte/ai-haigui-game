export type TDifficulty = 'easy' | 'medium' | 'hard'

// 海龟汤故事（汤面/汤底）
export type TStory = {
  id: string
  title: string
  difficulty: TDifficulty
  surface: string
  bottom: string
}

