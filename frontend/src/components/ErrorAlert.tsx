import { useEffect, type ReactNode } from 'react'

type TErrorAlertProps = {
  title?: string
  children: ReactNode
  hint?: ReactNode
  onDismiss?: () => void
  /** 秒；0 表示不自动关闭 */
  autoDismissSec?: number
}

export default function ErrorAlert({
  title = '出错了',
  children,
  hint,
  onDismiss,
  autoDismissSec = 14,
}: TErrorAlertProps) {
  useEffect(() => {
    if (!autoDismissSec || !onDismiss) return
    const t = window.setTimeout(() => onDismiss(), autoDismissSec * 1000)
    return () => window.clearTimeout(t)
  }, [autoDismissSec, onDismiss])

  return (
    <div
      className="ux-error-enter mt-3 rounded-xl bg-gradient-to-br from-amber-950/70 to-slate-900/60 px-3 py-3 text-xs leading-relaxed text-amber-100/90 ring-1 ring-amber-400/35 shadow-lg shadow-amber-950/20"
      role="alert"
    >
      <div className="flex items-start gap-2.5">
        <span
          className="mt-0.5 flex size-7 shrink-0 items-center justify-center rounded-lg bg-amber-400/15 text-amber-300 ring-1 ring-amber-400/25 motion-safe:animate-pulse"
          aria-hidden
        >
          !
        </span>
        <div className="min-w-0 flex-1">
          <div className="font-semibold text-amber-200">{title}</div>
          <div className="mt-1 break-words text-amber-100/88">{children}</div>
          {hint ? (
            <div className="mt-2 rounded-md bg-slate-950/40 px-2 py-1.5 text-[11px] leading-snug text-amber-200/70 ring-1 ring-amber-400/10">
              {hint}
            </div>
          ) : null}
        </div>
        {onDismiss ? (
          <button
            type="button"
            onClick={onDismiss}
            className="min-h-9 min-w-9 shrink-0 touch-manipulation rounded-lg text-amber-300/90 ring-1 ring-amber-400/25 transition hover:bg-amber-400/10 active:scale-95"
            aria-label="关闭提示"
          >
            ×
          </button>
        ) : null}
      </div>
    </div>
  )
}
