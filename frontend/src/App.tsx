import { Navigate, Outlet, Route, Routes, useLocation } from 'react-router-dom'
import Game from './pages/Game'
import Home from './pages/Home'
import Result from './pages/Result'

function PageShell() {
  const location = useLocation()
  return (
    <div
      key={location.pathname}
      className="ux-page-enter min-h-dvh bg-slate-900 text-amber-400"
    >
      <Outlet />
    </div>
  )
}

function App() {
  return (
    <Routes>
      <Route element={<PageShell />}>
        <Route path="/" element={<Home />} />
        <Route path="/game/:id" element={<Game />} />
        <Route path="/result/:id" element={<Result />} />
        <Route path="*" element={<Navigate to="/" replace />} />
      </Route>
    </Routes>
  )
}

export default App
