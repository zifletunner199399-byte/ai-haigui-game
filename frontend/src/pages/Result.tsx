import { useMemo, useState } from 'react'
import { useLocation, useNavigate, useParams } from 'react-router-dom'
import StoryReveal from '../components/StoryReveal'
import type { TMessage } from '../types'
import { getHostForStory } from '../data/hosts'
import { getNextStoryId, getStoryById } from '../data/stories'

type TResultLocationState = {
  messages?: TMessage[]
  endedReason?: 'reveal'
}

export default function Result() {
  const navigate = useNavigate()
  const { id } = useParams()
  const location = useLocation()

  const story = useMemo(() => getStoryById(id), [id])
  const host = useMemo(() => (story ? getHostForStory(story) : null), [story])
  const nextStoryId = useMemo(
    () => (story ? getNextStoryId(story.id) : null),
    [story],
  )
  const nextStory = useMemo(
    () => (nextStoryId ? getStoryById(nextStoryId) : null),
    [nextStoryId],
  )
  const state = location.state as TResultLocationState | null

  const messages = useMemo(() => state?.messages ?? [], [state])
  const endedReason = state?.endedReason
  const [showHistory, setShowHistory] = useState(false)
  const userQuestions = useMemo(
    () => messages.filter((m) => m.role === 'user'),
    [messages],
  )

  if (!story) {
    return (
      <div className="mx-auto flex w-full max-w-3xl flex-col gap-6 p-4">
        <div className="rounded-lg bg-slate-800/40 p-4 text-amber-200/90 ring-1 ring-amber-400/10">
          未找到该海龟汤（`{id}`）。
        </div>
        <button
          type="button"
          onClick={() => navigate('/')}
          className="rounded-lg bg-amber-400/20 px-4 py-2 text-amber-100 ring-1 ring-amber-400/30 hover:bg-amber-400/25"
        >
          返回大厅
        </button>
      </div>
    )
  }

  return (
    <div className="mx-auto flex w-full max-w-3xl flex-col gap-4 pb-[max(1rem,env(safe-area-inset-bottom))] pl-[max(1rem,env(safe-area-inset-left))] pr-[max(1rem,env(safe-area-inset-right))] pt-[max(1rem,env(safe-area-inset-top))]">
      <header className="relative overflow-hidden rounded-xl bg-slate-800/40 p-5 shadow-lg ring-1 ring-amber-400/10">
        <div className="pointer-events-none absolute inset-0 bg-[radial-gradient(circle_at_top,rgba(251,191,36,0.18),transparent_60%)]" />
        <div className="relative">
          <div className="text-[11px] font-medium uppercase tracking-[0.22em] text-amber-400/70">
            揭晓真相
          </div>
          <div className="mt-2 text-2xl font-semibold text-amber-300">
            {story.title}
          </div>
          <div className="mt-1 text-sm text-amber-200/80">
            本局共提问 {userQuestions.length} 次（上限 9）
            {host ? ` · 汤主 ${host.name}` : ''}
          </div>
          {endedReason === 'reveal' ? (
            <div className="mt-2 inline-flex rounded-md bg-amber-400/10 px-2 py-1 text-xs text-amber-200/80 ring-1 ring-amber-400/20">
              已查看汤底（中途可放弃）
            </div>
          ) : null}
        </div>
      </header>

      <StoryReveal
        story={story}
        messages={showHistory ? messages : []}
        onReplaySame={() => navigate(`/game/${story.id}`)}
        onNextStory={() =>
          nextStoryId ? navigate(`/game/${nextStoryId}`) : navigate('/')
        }
        nextStoryTitle={nextStory?.title ?? '—'}
        onBackHome={() => navigate('/')}
      />

      <div className="flex items-center justify-between gap-2 rounded-lg bg-slate-800/30 px-3 py-2 ring-1 ring-amber-400/10">
        <div className="text-xs text-amber-200/80">对话历史（可选）</div>
        <button
          type="button"
          onClick={() => setShowHistory((v) => !v)}
          className="min-h-9 min-w-[4.5rem] touch-manipulation rounded-md bg-amber-400/10 px-3 py-2 text-xs text-amber-100 ring-1 ring-amber-400/25 transition hover:bg-amber-400/15 active:scale-[0.97]"
        >
          {showHistory ? '隐藏' : '显示'}
        </button>
      </div>
    </div>
  )
}

