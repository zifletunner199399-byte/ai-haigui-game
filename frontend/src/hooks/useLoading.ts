import { useContext } from 'react'
import { LoadingContext } from '../context/loadingContext'

export function useLoading() {
  const v = useContext(LoadingContext)
  if (!v) throw new Error('useLoading must be used within LoadingProvider')
  return v
}
