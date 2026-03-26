import cors from 'cors'
import express from 'express'
import morgan from 'morgan'
import { completeWithDeepSeek } from './deepseek.js'
import { sendChatError } from './handlers/chatErrors.js'
import { asyncHandler } from './middleware/asyncHandler.js'
import { getOpenApiSpec } from './openapi.js'
import { buildHostPrompt } from './prompt.js'
import { attachFrontendStatic } from './serveFrontend.js'
import { isOriginAllowed } from './corsPolicy.js'

export function createApp() {
  const app = express()

  app.disable('x-powered-by')

  if (process.env.NODE_ENV === 'production') {
    app.set('trust proxy', 1)
  }

  app.use(
    cors({
      origin(origin, cb) {
        return cb(null, isOriginAllowed(origin))
      },
      credentials: true,
    }),
  )

  app.use(
    morgan(':method :url :status :res[content-length] - :response-time ms'),
  )

  app.use(express.json({ limit: '256kb' }))

  app.get('/', (_req, res, next) => {
    const hasStatic = Boolean(process.env.STATIC_DIST?.trim())
    if (hasStatic) {
      return next()
    }
    res.json({
      service: 'AI海龟汤 API',
      version: '1.0.0',
      docs: '/api/docs',
      endpoints: {
        'GET /': '服务信息（本页）；若配置 STATIC_DIST 则由前端接管根路径',
        'GET /api/docs': 'OpenAPI 3.0 接口文档（JSON）',
        'GET /api/test': '连通性测试',
        'POST /api/chat': 'AI 对话（body: question, story，可选 host）',
        'GET /health': '健康检查',
      },
    })
  })

  app.get('/api/docs', (_req, res) => {
    res.json(getOpenApiSpec())
  })

  app.get('/api/test', (_req, res) => {
    res.json({
      ok: true,
      message: 'API is running',
      time: new Date().toISOString(),
      deepseekConfigured: Boolean(process.env.DEEPSEEK_API_KEY?.trim()),
    })
  })

  app.post(
    '/api/chat',
    asyncHandler(async (req, res) => {
      const { question, story, host } = req.body ?? {}

      if (typeof question !== 'string' || !question.trim()) {
        return res.status(400).json({
          error: 'INVALID_QUESTION',
          message: 'question 必须为非空字符串',
        })
      }

      if (!story || typeof story !== 'object' || Array.isArray(story)) {
        return res.status(400).json({
          error: 'INVALID_STORY',
          message: 'story 必须为对象',
        })
      }

      const { surface, bottom } = story
      if (typeof surface !== 'string' || typeof bottom !== 'string') {
        return res.status(400).json({
          error: 'INVALID_STORY_FIELDS',
          message:
            'story 需包含字符串字段 surface（汤面）与 bottom（汤底）',
        })
      }

      const hostForPrompt =
        host &&
        typeof host === 'object' &&
        !Array.isArray(host) &&
        typeof host.promptCue === 'string'
          ? { promptCue: host.promptCue }
          : null

      const prompt = buildHostPrompt(
        question.trim(),
        { surface, bottom },
        hostForPrompt,
      )

      try {
        const answer = await completeWithDeepSeek(prompt)
        return res.json({ answer })
      } catch (e) {
        if (sendChatError(res, e)) return
        console.error('[POST /api/chat] unhandled', e)
        throw e
      }
    }),
  )

  app.get('/health', (_req, res) => {
    res.status(200).send('ok')
  })

  attachFrontendStatic(app)

  // 404（未匹配的 API 或非静态资源）
  app.use((_req, res) => {
    res.status(404).json({
      error: 'NOT_FOUND',
      message: '不存在的路径',
    })
  })

  app.use((err, req, res, _next) => {
    if (err instanceof SyntaxError && 'body' in err) {
      return res.status(400).json({
        error: 'INVALID_JSON',
        message: '请求体不是合法 JSON',
      })
    }

    console.error(
      '[express error]',
      req.method,
      req.originalUrl,
      err?.stack || err,
    )

    if (res.headersSent) return

    const message =
      process.env.NODE_ENV === 'production'
        ? '服务器内部错误'
        : err instanceof Error
          ? err.message
          : '服务器内部错误'

    res.status(500).json({
      error: 'INTERNAL_ERROR',
      message,
    })
  })

  return app
}
