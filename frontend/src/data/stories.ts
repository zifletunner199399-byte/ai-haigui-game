import type { TDifficulty } from '../types/TStory'
import type { TStory } from '../types/TStory'
import { easyStories } from './storiesEasy'
import { mediumStories } from './storiesMedium'
import { hardStories } from './storiesHard'

/**
 * 海龟汤数据：每则汤底为唯一事实链，便于 AI 严格判断 是/否/无关。
 * 共 60 则：简单 / 中等 / 困难各 20，与三位汤主一一对应（见 hosts.ts）。
 */
export const stories: TStory[] = [
  ...easyStories,
  ...mediumStories,
  ...hardStories,
]

export const STORIES: TStory[] = stories

export function getStoriesByDifficulty(d: TDifficulty): TStory[] {
  return stories.filter((s) => s.difficulty === d)
}

export function getStoryById(storyId: string | undefined): TStory | null {
  if (!storyId) return null
  return stories.find((s) => s.id === storyId) ?? null
}

/** 同一难度内下一则 id；该难度最后一则后回到该难度第一则。 */
export function getNextStoryId(storyId: string): string | null {
  const story = stories.find((s) => s.id === storyId)
  if (!story) return null
  const tier = stories.filter((s) => s.difficulty === story.difficulty)
  const idx = tier.findIndex((s) => s.id === storyId)
  if (idx < 0) return null
  return tier[(idx + 1) % tier.length].id
}
