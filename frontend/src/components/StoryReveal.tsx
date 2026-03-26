import type { TMessage, TStory } from '../types'

type TStoryRevealProps = {
  story: TStory
  messages: TMessage[]
  onReplaySame: () => void
  onNextStory: () => void
  nextStoryTitle: string
  onBackHome: () => void
}

export default function StoryReveal({
  story,
  messages,
  onReplaySame,
  onNextStory,
  nextStoryTitle,
  onBackHome,
}: TStoryRevealProps) {
  const userQuestions = messages.filter((m) => m.role === 'user')

  return (
    <div className="flex flex-col gap-4">
      <div className="reveal-enter reveal-sweep rounded-lg bg-slate-800/40 p-4 shadow-lg ring-1 ring-amber-400/15">
        <div className="text-[11px] font-medium uppercase tracking-[0.2em] text-amber-400/70">
          汤底
        </div>
        <div className="mt-3 whitespace-pre-wrap break-words text-base leading-relaxed text-amber-100">
          {story.bottom}
        </div>
      </div>

      <div className="rounded-lg bg-slate-800/40 p-4 ring-1 ring-amber-400/10">
        <div className="text-sm text-amber-200/80">你的提问记录（可选）</div>
        <div className="mt-2 flex flex-col gap-2">
          {userQuestions.length === 0 ? (
            <div className="text-sm text-amber-100/70">暂无提问</div>
          ) : (
            userQuestions.map((q) => (
              <div
                key={q.id}
                className="rounded-md bg-slate-900/40 px-3 py-2 text-sm text-amber-100/90"
              >
                {q.content}
              </div>
            ))
          )}
        </div>
      </div>

      <div className="flex flex-col gap-2 sm:flex-row sm:flex-wrap sm:justify-stretch">
        <button
          type="button"
          onClick={onReplaySame}
          className="min-h-11 touch-manipulation rounded-lg bg-amber-400/20 px-4 py-3 text-sm font-medium text-amber-100 ring-1 ring-amber-400/30 transition hover:bg-amber-400/28 active:scale-[0.98] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-amber-400/45 sm:min-h-10 sm:min-w-[8rem] sm:flex-1"
        >
          再玩本题
        </button>
        <button
          type="button"
          onClick={onNextStory}
          className="min-h-11 touch-manipulation rounded-lg bg-amber-400/15 px-4 py-3 text-sm font-medium text-amber-100 ring-1 ring-amber-400/25 transition hover:bg-amber-400/22 active:scale-[0.98] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-amber-400/40 sm:min-h-10 sm:min-w-[8rem] sm:flex-1"
        >
          下一题（同难度）
          <span className="mt-0.5 block text-xs font-normal text-amber-200/70">
            {nextStoryTitle}
          </span>
        </button>
        <button
          type="button"
          onClick={onBackHome}
          className="min-h-11 touch-manipulation rounded-lg bg-slate-800/60 px-4 py-3 text-sm font-medium text-amber-100 ring-1 ring-amber-400/20 transition hover:bg-slate-800/85 active:scale-[0.98] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-amber-400/35 sm:min-h-10 sm:min-w-[8rem] sm:flex-1"
        >
          返回大厅
        </button>
      </div>
    </div>
  )
}

