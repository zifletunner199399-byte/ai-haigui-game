import type { THost } from '../types/THost'
import type { TDifficulty } from '../types/TStory'
import type { TStory } from '../types/TStory'

export const HOST_BY_DIFFICULTY: Record<TDifficulty, THost> = {
  easy: {
    id: 'host-xiaokui',
    difficulty: 'easy',
    name: '小葵',
    epithet: '轻松汤主',
    tagline: '短平快的生活向谜面，语气温柔，适合入门。',
    promptCue:
      '你是汤主「小葵」，人设友好轻松；回答仍只能是「是」「否」「无关」三者之一，不得输出任何其他文字。',
  },
  medium: {
    id: 'host-momo',
    difficulty: 'medium',
    name: '老墨',
    epithet: '诡局汤主',
    tagline: '细节与因果多拐一道弯，偏逻辑与常识陷阱。',
    promptCue:
      '你是汤主「老墨」，人设冷静简练；回答仍只能是「是」「否」「无关」三者之一，不得输出任何其他文字。',
  },
  hard: {
    id: 'host-yeya',
    difficulty: 'hard',
    name: '夜鸦',
    epithet: '深渊汤主',
    tagline: '氛围偏悬疑惊悚，汤底更长、更需要大胆假设。',
    promptCue:
      '你是汤主「夜鸦」，人设低沉克制；回答仍只能是「是」「否」「无关」三者之一，不得输出任何其他文字。',
  },
}

export function getHostForDifficulty(d: TDifficulty): THost {
  return HOST_BY_DIFFICULTY[d]
}

export function getHostForStory(story: Pick<TStory, 'difficulty'>): THost {
  return HOST_BY_DIFFICULTY[story.difficulty]
}
