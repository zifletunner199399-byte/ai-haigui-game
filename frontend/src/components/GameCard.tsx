import { useNavigate } from 'react-router-dom'
import type { THost, TDifficulty, TStory } from '../types'

type TGameCardProps = {
  story: TStory
  host: THost
}

function difficultyLabel(difficulty: TDifficulty): string {
  if (difficulty === 'easy') return '简单'
  if (difficulty === 'medium') return '中等'
  return '困难'
}

export default function GameCard({ story, host }: TGameCardProps) {
  const navigate = useNavigate()

  return (
    <button
      type="button"
      onClick={() => navigate(`/game/${story.id}`)}
      className="w-full touch-manipulation rounded-lg bg-slate-900/40 p-4 text-left shadow-lg ring-1 ring-amber-400/20 transition duration-200 hover:-translate-y-0.5 hover:bg-slate-900/70 hover:ring-amber-400/40 active:translate-y-0 active:scale-[0.99] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-amber-400/45"
    >
      <div className="flex items-center justify-between gap-3">
        <div className="min-w-0">
          <div className="truncate text-base font-semibold text-amber-300">
            {story.title}
          </div>
          <div className="mt-1 text-xs text-amber-200/65">
            汤主 {host.name} · {difficultyLabel(story.difficulty)}
          </div>
        </div>
        <div className="shrink-0 rounded-md bg-amber-400/10 px-2 py-1 text-xs text-amber-300 ring-1 ring-amber-400/20">
          9 回合
        </div>
      </div>
    </button>
  )
}

