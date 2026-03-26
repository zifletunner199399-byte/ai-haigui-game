import { existsSync } from 'node:fs'
import { resolve } from 'node:path'
import express from 'express'

/**
 * 若设置 STATIC_DIST（相对 server 工作目录或绝对路径），则托管前端构建产物并做 SPA 回退。
 * 与 /api/* 并存：请先注册所有 API 路由，再调用本函数。
 */
export function attachFrontendStatic(app) {
  const raw = process.env.STATIC_DIST?.trim()
  if (!raw) return null

  const staticPath = resolve(raw)
  if (!existsSync(staticPath)) {
    console.warn('[STATIC_DIST] 目录不存在，跳过静态托管:', staticPath)
    return null
  }

  app.use(
    express.static(staticPath, {
      index: false,
      maxAge: process.env.NODE_ENV === 'production' ? '1d' : 0,
    }),
  )

  app.get(/.*/, (req, res, next) => {
    if (req.method !== 'GET' && req.method !== 'HEAD') return next()
    if (req.path.startsWith('/api')) return next()
    const indexFile = resolve(staticPath, 'index.html')
    if (!existsSync(indexFile)) return next()
    return res.sendFile(indexFile)
  })

  console.log('[STATIC_DIST] 前端静态资源:', staticPath)
  return staticPath
}
