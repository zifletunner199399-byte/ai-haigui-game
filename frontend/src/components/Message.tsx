import type { TRole } from '../types'

export type TMessageBubble = {
  role: TRole
  content: string
}

type TMessageProps = {
  message: TMessageBubble
}

function UserIcon() {
  return (
    <span
      className="flex size-9 shrink-0 items-center justify-center rounded-full bg-amber-400/20 text-xs font-semibold text-amber-300 ring-1 ring-amber-400/35"
      aria-hidden
    >
      我
    </span>
  )
}

function AssistantIcon() {
  return (
    <span
      className="flex size-9 shrink-0 items-center justify-center rounded-full bg-slate-700 text-amber-400 ring-1 ring-amber-400/25"
      aria-hidden
      title="主持人"
    >
      <svg
        xmlns="http://www.w3.org/2000/svg"
        viewBox="0 0 24 24"
        fill="currentColor"
        className="size-5"
        aria-hidden
      >
        <path d="M12 2a2 2 0 012 2v1h1.5A2.5 2.5 0 0118 7.5V9a4 4 0 01-2.31 3.63l-.3 1.5a2 2 0 01-1.96 1.62L13.5 20h2a1 1 0 011 1v1H7.5v-1a1 1 0 011-1h2l-.93-4.25A2 2 0 018.61 13.5l-.3-1.5A4 4 0 016 9V7.5A2.5 2.5 0 018.5 5H10V4a2 2 0 012-2zm-1 3v1h2V5h-2zM8.5 7a.5.5 0 00-.5.5V9a2 2 0 001.11 1.79l.39.2.52 2.6a.5.5 0 00.49.41h3.98a.5.5 0 00.49-.41l.52-2.6.39-.2A2 2 0 0016 9V7.5a.5.5 0 00-.5-.5h-7z" />
      </svg>
    </span>
  )
}

export default function Message({ message }: TMessageProps) {
  const isUser = message.role === 'user'

  if (isUser) {
    return (
      <div className="ux-msg-in flex w-full justify-end">
        <div className="flex max-w-[min(85%,28rem)] items-end gap-2">
          <div className="min-w-0">
            <div className="rounded-lg rounded-br-md bg-amber-400/15 px-3 py-2 text-amber-100 shadow-lg ring-1 ring-amber-400/35">
              <p className="whitespace-pre-wrap break-words text-sm leading-relaxed">
                {message.content}
              </p>
            </div>
          </div>
          <UserIcon />
        </div>
      </div>
    )
  }

  return (
    <div className="ux-msg-in flex w-full justify-start">
      <div className="flex max-w-[min(85%,28rem)] items-end gap-2">
        <AssistantIcon />
        <div className="min-w-0">
          <div className="mb-0.5 text-[10px] font-medium uppercase tracking-wide text-amber-200/60">
            主持人
          </div>
          <div className="rounded-lg rounded-bl-md bg-slate-800/80 px-3 py-2 text-amber-100/95 shadow-lg ring-1 ring-amber-400/15">
            <p className="whitespace-pre-wrap break-words text-sm leading-relaxed">
              {message.content}
            </p>
          </div>
        </div>
      </div>
    </div>
  )
}
