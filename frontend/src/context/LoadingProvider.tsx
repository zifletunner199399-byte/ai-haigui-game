import { useCallback, useMemo, useState, type ReactNode } from 'react'
import { LoadingContext, type TLoadingState } from './loadingContext'

function GlobalLoadingBar({ label }: { label: string }) {
  return (
    <div
      className="pointer-events-none fixed inset-x-0 top-[max(0px,env(safe-area-inset-top))] z-[100] flex flex-col"
      role="progressbar"
      aria-valuetext={label}
      aria-busy="true"
    >
      <div className="h-0.5 w-full overflow-hidden bg-slate-800/80">
        <div className="ux-load-bar h-full w-full" />
      </div>
      <div className="sr-only">{label}</div>
    </div>
  )
}

export default function LoadingProvider({ children }: { children: ReactNode }) {
  const [state, setState] = useState<TLoadingState>({
    active: false,
    label: '加载中…',
  })

  const setLoading = useCallback((active: boolean, label = '加载中…') => {
    setState({ active, label: label.trim() || '加载中…' })
  }, [])

  const value = useMemo(
    () => ({ state, setLoading }),
    [state, setLoading],
  )

  return (
    <LoadingContext.Provider value={value}>
      {state.active ? <GlobalLoadingBar label={state.label} /> : null}
      {children}
    </LoadingContext.Provider>
  )
}
