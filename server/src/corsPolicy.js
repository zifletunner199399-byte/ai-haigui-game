/**
 * 显式允许的来源（FRONTEND_ORIGIN 逗号分隔）；未配置时默认本地 Vite 端口。
 * @returns {string[]}
 */
export function getExplicitOrigins() {
  const fromEnv = process.env.FRONTEND_ORIGIN
  if (fromEnv && fromEnv.trim()) {
    return fromEnv.split(',').map((s) => s.trim()).filter(Boolean)
  }
  return [
    'http://localhost:5173',
    'http://127.0.0.1:5173',
    'http://localhost:5174',
    'http://127.0.0.1:5174',
    'http://localhost:5175',
    'http://127.0.0.1:5175',
  ]
}

/**
 * 是否允许该 Origin（CORS）。
 * 测试上线：可设 CORS_ALLOW_VERCEL=true 放行 https://*.vercel.app（含各次 Preview 域名）。
 */
export function isOriginAllowed(origin) {
  if (!origin) return true
  const list = getExplicitOrigins()
  if (list.includes(origin)) return true
  const allowVercel =
    process.env.CORS_ALLOW_VERCEL === '1' ||
    process.env.CORS_ALLOW_VERCEL === 'true'
  if (allowVercel) {
    try {
      const u = new URL(origin)
      if (u.protocol === 'https:' && u.hostname.endsWith('.vercel.app')) {
        return true
      }
    } catch {
      return false
    }
  }
  return false
}
