import type { TDifficulty } from './TStory'

/** 与难度一一对应的汤主人设（仅展示与 prompt 补充，不改变是/否/无关规则） */
export type THost = {
  id: string
  difficulty: TDifficulty
  name: string
  epithet: string
  tagline: string
  /** 给模型的人设补充；回答仍只能是一个词 */
  promptCue: string
}
