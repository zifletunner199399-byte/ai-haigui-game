import { useEffect, useMemo, useRef, useState } from 'react'
import type { TMessage } from '../types'
import Message from './Message'
import Spinner from './Spinner'

type TChatBoxProps = {
  messages: TMessage[]
  maxTurns: number
  currentTurn: number
  disabled: boolean
  /** 等待 AI 回复时禁用输入，避免重复提交 */
  busy?: boolean
  onSend: (question: string) => void | Promise<void>
}

function TypingRow() {
  return (
    <div
      className="ux-msg-in flex w-full justify-start"
      aria-live="polite"
      aria-busy="true"
    >
      <div className="flex max-w-[min(85%,28rem)] items-center gap-2">
        <span
          className="flex size-9 shrink-0 items-center justify-center rounded-full bg-slate-700 text-amber-400 ring-1 ring-amber-400/25"
          aria-hidden
        >
          <Spinner className="size-3.5 border-amber-400/30 border-t-amber-400" />
        </span>
        <div className="rounded-lg rounded-bl-md bg-slate-800/80 px-3 py-2.5 shadow-lg ring-1 ring-amber-400/15">
          <div className="flex items-center gap-2">
            <span className="text-xs text-amber-200/85">主持人正在判断</span>
            <span className="flex gap-0.5" aria-hidden>
              <span className="size-1 animate-bounce rounded-full bg-amber-400/70 [animation-delay:-0.2s]" />
              <span className="size-1 animate-bounce rounded-full bg-amber-400/70 [animation-delay:-0.1s]" />
              <span className="size-1 animate-bounce rounded-full bg-amber-400/70" />
            </span>
          </div>
        </div>
      </div>
    </div>
  )
}

function EmptyChatHint() {
  return (
    <div className="flex flex-col items-center justify-center gap-4 px-3 py-8 text-center sm:py-10">
      <div
        className="ux-empty-icon flex size-16 items-center justify-center rounded-2xl bg-amber-400/10 ring-1 ring-amber-400/25"
        aria-hidden
      >
        <svg
          xmlns="http://www.w3.org/2000/svg"
          viewBox="0 0 24 24"
          fill="currentColor"
          className="size-8 text-amber-400/80"
        >
          <path d="M12 2C6.48 2 2 6.04 2 10.5c0 2.27 1.09 4.3 2.82 5.7L3 22l6.3-1.68A8.45 8.45 0 0012 19c5.52 0 10-4.04 10-8.5S17.52 2 12 2zm0 15.5c-.78 0-1.54-.1-2.26-.3l-.51-.14-3.47.93.93-3.18-.17-.55A6.42 6.42 0 014 10.5C4 7.42 7.58 4.5 12 4.5S20 7.42 20 10.5 16.42 17.5 12 17.5zM8 10h1.5v1.5H8V10zm6.5 0H16v1.5h-1.5V10zm-3.25 0h1.5v1.5h-1.5V10z" />
        </svg>
      </div>
      <div>
        <p className="text-sm font-medium text-amber-200">从这里开始推理</p>
        <p className="mt-1.5 max-w-xs text-xs leading-relaxed text-amber-200/60">
          在下方输入你的第一个问题。主持人只会回答「是」「否」「无关」——尽量问能锁定关键事实的句子。
        </p>
      </div>
      <ul className="max-w-xs space-y-1.5 text-left text-[11px] leading-snug text-amber-200/45">
        <li>· 先确认人物、地点、时间是否在汤底里成立</li>
        <li>· 避免一次问多个互不相关的问题</li>
        <li>· 还剩 9 次机会，问得越准越快接近真相</li>
      </ul>
    </div>
  )
}

export default function ChatBox({
  messages,
  maxTurns,
  currentTurn,
  disabled,
  busy = false,
  onSend,
}: TChatBoxProps) {
  const [question, setQuestion] = useState('')
  const listRef = useRef<HTMLDivElement | null>(null)
  const listEndRef = useRef<HTMLDivElement | null>(null)

  const inputLocked = disabled || busy || currentTurn >= maxTurns

  const canSend = useMemo(() => {
    if (inputLocked) return false
    return question.trim().length > 0
  }, [inputLocked, question])

  useEffect(() => {
    listEndRef.current?.scrollIntoView({ behavior: 'smooth', block: 'end' })
  }, [messages, busy])

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault()
    const trimmed = question.trim()
    if (!trimmed || !canSend) return
    setQuestion('')
    await onSend(trimmed)
  }

  return (
    <div className="flex h-full min-h-0 flex-col gap-3">
      <div
        ref={listRef}
        className="min-h-0 flex-1 overflow-y-auto overscroll-contain rounded-lg bg-slate-800/40 p-3 ring-1 ring-amber-400/10 [-webkit-overflow-scrolling:touch]"
        aria-label="聊天记录"
      >
        <div className="flex flex-col gap-3">
          {messages.length === 0 && !busy ? <EmptyChatHint /> : null}
          {messages.length > 0
            ? messages.map((m) => <Message key={m.id} message={m} />)
            : null}
          {busy ? <TypingRow /> : null}
          <div ref={listEndRef} aria-hidden />
        </div>
      </div>

      <div className="shrink-0 rounded-lg bg-slate-800/40 p-3 ring-1 ring-amber-400/10">
        <div className="mb-2 flex flex-wrap items-center gap-x-3 gap-y-1 text-xs text-amber-200/80">
          <span>
            已用回合：{Math.min(currentTurn, maxTurns)} / {maxTurns}
          </span>
          {busy ? (
            <span className="inline-flex items-center gap-1.5 text-amber-400/85">
              <Spinner className="size-3 border-amber-400/25 border-t-amber-400" />
              等待回复…
            </span>
          ) : null}
        </div>
        <form onSubmit={handleSubmit}>
          <div className="flex gap-2">
            <input
              type="text"
              enterKeyHint="send"
              value={question}
              onChange={(e) => setQuestion(e.target.value)}
              onKeyDown={(e) => {
                if (e.key !== 'Enter') return
                if (e.nativeEvent.isComposing) return
                if (!canSend) {
                  e.preventDefault()
                  return
                }
              }}
              disabled={inputLocked}
              className="min-h-11 flex-1 touch-manipulation rounded-md bg-slate-900/50 px-3 py-2.5 text-base text-amber-100 ring-1 ring-amber-400/10 outline-none transition-[box-shadow] placeholder:text-amber-200/40 focus-visible:ring-2 focus-visible:ring-amber-400/35 disabled:opacity-50 sm:text-sm"
              placeholder="输入你的问题（事实向）"
              autoComplete="off"
            />
            <button
              type="submit"
              disabled={!canSend || busy}
              className="min-h-11 min-w-[4.5rem] touch-manipulation rounded-md bg-amber-400/15 px-4 text-sm font-medium text-amber-100 ring-1 ring-amber-400/30 transition active:scale-[0.97] disabled:pointer-events-none disabled:opacity-50 sm:min-w-[5rem] sm:px-3"
            >
              {busy ? (
                <span className="inline-flex items-center justify-center gap-1.5">
                  <Spinner className="size-3.5" label="发送中" />
                </span>
              ) : (
                '发送'
              )}
            </button>
          </div>
        </form>
      </div>
    </div>
  )
}
