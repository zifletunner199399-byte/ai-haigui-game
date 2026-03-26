import GameCard from '../components/GameCard'
import { HOST_BY_DIFFICULTY } from '../data/hosts'
import { getStoriesByDifficulty } from '../data/stories'
import type { TDifficulty } from '../types'

const ORDER: TDifficulty[] = ['easy', 'medium', 'hard']

function sectionTitle(d: TDifficulty): string {
  if (d === 'easy') return '入门篇'
  if (d === 'medium') return '进阶篇'
  return '深渊篇'
}

export default function Home() {
  return (
    <div className="mx-auto w-full max-w-5xl pb-[max(1rem,env(safe-area-inset-bottom))] pl-[max(1rem,env(safe-area-inset-left))] pr-[max(1rem,env(safe-area-inset-right))] pt-[max(1rem,env(safe-area-inset-top))]">
      <header className="ux-card-in relative overflow-hidden rounded-xl bg-slate-800/40 p-6 shadow-lg ring-1 ring-amber-400/10 transition-[box-shadow,transform] duration-300 hover:shadow-xl hover:shadow-amber-950/20">
        <div className="pointer-events-none absolute inset-0 bg-[radial-gradient(circle_at_top,rgba(251,191,36,0.18),transparent_60%)]" />

        <div className="text-2xl font-semibold text-amber-300">AI海龟汤</div>
        <p className="mt-2 max-w-2xl text-sm leading-relaxed text-amber-200/80">
          三位汤主各自主持一种难度，每档 20 则故事。每局最多 9 次提问，AI 只回答：是 /
          否 / 无关。在蛛丝马迹里还原「汤底」真相。
        </p>
        <div className="mt-3 text-xs text-amber-200/70">
          点击卡片进入游戏；揭晓页「下一题」会在同一难度内轮换。
        </div>
      </header>

      <div className="mt-8 flex flex-col gap-10">
        {ORDER.map((difficulty) => {
          const host = HOST_BY_DIFFICULTY[difficulty]
          const tierStories = getStoriesByDifficulty(difficulty)
          return (
            <section
              key={difficulty}
              className="rounded-xl bg-slate-900/25 p-4 ring-1 ring-amber-400/10 sm:p-5"
              aria-labelledby={`host-${difficulty}`}
            >
              <div
                id={`host-${difficulty}`}
                className="mb-4 flex flex-col gap-1 border-b border-amber-400/15 pb-4 sm:flex-row sm:items-end sm:justify-between"
              >
                <div>
                  <div className="text-[11px] font-medium uppercase tracking-[0.18em] text-amber-400/65">
                    {sectionTitle(difficulty)} · {host.epithet}
                  </div>
                  <div className="mt-1 text-xl font-semibold text-amber-300">
                    {host.name}
                  </div>
                  <p className="mt-1 max-w-xl text-sm text-amber-200/75">
                    {host.tagline}
                  </p>
                </div>
                <div className="mt-2 shrink-0 text-xs text-amber-200/55 sm:mt-0">
                  共 {tierStories.length} 则
                </div>
              </div>

              <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-3">
                {tierStories.map((s, i) => (
                  <div
                    key={s.id}
                    className="ux-card-in"
                    style={{ animationDelay: `${Math.min(i, 11) * 45}ms` }}
                  >
                    <GameCard story={s} host={host} />
                  </div>
                ))}
              </div>
            </section>
          )
        })}
      </div>
    </div>
  )
}
