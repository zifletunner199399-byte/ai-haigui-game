import { useCallback, useMemo, useState } from 'react'
import { useNavigate, useParams } from 'react-router-dom'
import { askAI } from '../api/api'
import ChatBox from '../components/ChatBox'
import ErrorAlert from '../components/ErrorAlert'
import { useLoading } from '../hooks/useLoading'
import type { TMessage } from '../types'
import { getHostForStory } from '../data/hosts'
import { getStoryById } from '../data/stories'
import { makeId } from '../utils/makeId'

const MAX_TURNS = 9
type TGameStatus = 'playing' | 'ended'

export default function Game() {
  const navigate = useNavigate()
  const { id } = useParams()
  const { setLoading } = useLoading()

  const story = useMemo(() => getStoryById(id), [id])
  const host = useMemo(() => (story ? getHostForStory(story) : null), [story])
  const [messages, setMessages] = useState<TMessage[]>([])
  const [isAsking, setIsAsking] = useState(false)
  const [askError, setAskError] = useState<string | null>(null)
  const [gameStatus, setGameStatus] = useState<TGameStatus>('playing')

  const dismissAskError = useCallback(() => setAskError(null), [])

  const userTurnCount = useMemo(
    () => messages.filter((m) => m.role === 'user').length,
    [messages],
  )

  const finished = userTurnCount >= MAX_TURNS || gameStatus === 'ended'

  const onAsk = async (question: string) => {
    if (!story) return
    if (finished) return
    if (isAsking) return

    const now = Date.now()
    const userMsg: TMessage = {
      id: makeId(),
      role: 'user',
      content: question,
      timestamp: now,
    }

    setAskError(null)
    setMessages((prev) => [...prev, userMsg])
    setIsAsking(true)
    setLoading(true, '主持人思考中…')

    try {
      const answer = await askAI(question, story)
      setMessages((prev) => [
        ...prev,
        {
          id: makeId(),
          role: 'assistant',
          content: answer,
          timestamp: Date.now(),
        },
      ])
    } catch (e) {
      const msg = e instanceof Error ? e.message : '请求失败'
      setAskError(msg)
      // 接口失败时仍只展示「是/否/无关」之一，避免破坏游戏规则
      setMessages((prev) => [
        ...prev,
        {
          id: makeId(),
          role: 'assistant',
          content: '无关',
          timestamp: Date.now(),
        },
      ])
    } finally {
      setIsAsking(false)
      setLoading(false)
    }
  }

  const reveal = () => {
    if (!story) return
    setGameStatus('ended')
    navigate(`/result/${story.id}`, {
      state: { messages, endedReason: 'reveal' as const },
    })
  }

  const endGame = () => {
    setGameStatus('ended')
    navigate('/', { replace: true })
  }

  if (!story) {
    return (
      <div className="mx-auto flex min-h-dvh w-full max-w-3xl flex-col justify-center gap-6 p-6">
        <div className="rounded-xl bg-slate-800/50 p-6 text-center shadow-lg ring-1 ring-amber-400/15">
          <p className="text-amber-200/90">未找到该海龟汤（id: {id ?? '—'}）。</p>
        </div>
        <button
          type="button"
          onClick={() => navigate('/')}
          className="mx-auto rounded-lg bg-amber-400/20 px-6 py-2.5 text-amber-100 ring-1 ring-amber-400/35 transition hover:bg-amber-400/30"
        >
          返回大厅
        </button>
      </div>
    )
  }

  return (
    <div className="mx-auto flex min-h-dvh w-full max-w-3xl flex-col pb-[max(1.25rem,env(safe-area-inset-bottom))] pl-[max(1rem,env(safe-area-inset-left))] pr-[max(1rem,env(safe-area-inset-right))] pt-[max(1rem,env(safe-area-inset-top))]">
      {/* 1. 顶部：标题 + 汤面（由 URL 参数 id 解析 story） */}
      <header className="shrink-0 space-y-3">
        <div className="relative overflow-hidden rounded-xl bg-slate-800/45 p-5 shadow-lg ring-1 ring-amber-400/12">
          <div className="pointer-events-none absolute inset-0 bg-[radial-gradient(ellipse_at_top,rgba(251,191,36,0.12),transparent_55%)]" />
          <div className="relative">
            <h1 className="text-xl font-semibold tracking-tight text-amber-300">
              {story.title}
            </h1>
            {host ? (
              <p className="mt-1 text-xs text-amber-200/70">
                本局汤主：{host.epithet} · {host.name}
              </p>
            ) : null}
            <p className="mt-1.5 text-xs leading-relaxed text-amber-200/75">
              最多 {MAX_TURNS} 次提问 · AI 只回答：是 / 否 / 无关
            </p>
            <p className="mt-2 text-[11px] leading-relaxed text-amber-200/60">
              「是」只表示你这句话与汤底一致，不等于整题通关；推理充分后点「查看汤底」。揭晓页可点「下一题」继续。
            </p>
          </div>
        </div>

        <section
          className="rounded-xl bg-slate-900/35 p-4 shadow-lg ring-1 ring-amber-400/10"
          aria-labelledby="game-surface-label"
        >
          <div
            id="game-surface-label"
            className="text-[11px] font-medium uppercase tracking-[0.2em] text-amber-400/70"
          >
            汤面
          </div>
          <p className="mt-2 whitespace-pre-wrap break-words text-sm leading-relaxed text-amber-100/95">
            {story.surface}
          </p>
        </section>
      </header>

      {askError ? (
        <ErrorAlert
          onDismiss={dismissAskError}
          autoDismissSec={16}
          hint={
            <>
              本次已按规则暂答「无关」。开发环境请确认后端在{' '}
              <code className="rounded bg-slate-950/50 px-1 py-0.5 text-[10px]">
                :3000
              </code>{' '}
              运行（Vite 将{' '}
              <code className="rounded bg-slate-950/50 px-1 py-0.5 text-[10px]">
                /api
              </code>{' '}
              代理过去）；生产环境可设置{' '}
              <code className="rounded bg-slate-950/50 px-1 py-0.5 text-[10px]">
                VITE_API_CHAT_URL
              </code>
              。
            </>
          }
        >
          {askError}
        </ErrorAlert>
      ) : null}

      {/* 3. 中间：ChatBox（占据剩余高度，便于滚动） */}
      <main className="mt-4 flex min-h-0 flex-1 flex-col">
        <div className="flex min-h-[50vh] flex-1 flex-col md:min-h-[52vh]">
          <ChatBox
            messages={messages}
            maxTurns={MAX_TURNS}
            currentTurn={userTurnCount}
            disabled={finished}
            busy={isAsking}
            onSend={onAsk}
          />
        </div>
      </main>

      {/* 4. 底部：操作按钮 */}
      <footer className="mt-4 flex shrink-0 flex-col gap-2 sm:flex-row sm:justify-end">
        <button
          type="button"
          onClick={reveal}
          className="order-1 min-h-11 touch-manipulation rounded-lg bg-amber-400/20 px-4 py-3 text-sm font-medium text-amber-100 ring-1 ring-amber-400/35 transition hover:bg-amber-400/28 active:scale-[0.98] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-amber-400/45 sm:order-none sm:min-h-10 sm:min-w-[8rem]"
        >
          查看汤底
        </button>
        <button
          type="button"
          onClick={endGame}
          className="order-2 min-h-11 touch-manipulation rounded-lg bg-slate-800/70 px-4 py-3 text-sm font-medium text-amber-100/95 ring-1 ring-amber-400/20 transition hover:bg-slate-800 active:scale-[0.98] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-amber-400/35 sm:min-h-10 sm:min-w-[8rem]"
        >
          结束游戏
        </button>
      </footer>
    </div>
  )
}
