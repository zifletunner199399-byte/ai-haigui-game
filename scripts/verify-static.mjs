/**
 * 本地验证：STATIC_DIST 下 GET / 与 SPA 路由是否返回 HTML，/api/test 是否正常。
 * 用法（在仓库根目录）：STATIC_DIST=../frontend/dist NODE_ENV=production node scripts/verify-static.mjs
 * 需在 server 目录为 cwd 时把 STATIC_DIST 设为 ../frontend/dist
 */
import http from 'node:http'
import { dirname, resolve } from 'node:path'
import { fileURLToPath } from 'node:url'
import { createApp } from '../server/src/app.js'

const root = resolve(dirname(fileURLToPath(import.meta.url)), '..')
process.chdir(resolve(root, 'server'))
if (!process.env.STATIC_DIST?.trim()) {
  process.env.STATIC_DIST = resolve(root, 'frontend/dist')
}
process.env.NODE_ENV = 'production'

const app = createApp()
const server = http.createServer(app)

await new Promise((r) => server.listen(0, '127.0.0.1', r))
const { port } = server.address()
const base = `http://127.0.0.1:${port}`

try {
  const r1 = await fetch(`${base}/`)
  const t1 = await r1.text()
  console.assert(r1.ok, 'GET / should be ok')
  console.assert(t1.includes('<div id="root">'), 'GET / should be index.html')

  const r2 = await fetch(`${base}/api/test`)
  console.assert(r2.ok, 'GET /api/test should be ok')
  const j2 = await r2.json()
  console.assert(j2.ok === true, 'api test json')

  const r3 = await fetch(`${base}/game/easy-01`)
  const t3 = await r3.text()
  console.assert(r3.ok, 'GET /game/* should be ok')
  console.assert(t3.includes('<div id="root">'), 'SPA fallback')

  console.log('verify-static: OK')
} finally {
  server.close()
}
