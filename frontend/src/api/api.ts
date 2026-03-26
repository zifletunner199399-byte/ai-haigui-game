import { getHostForStory } from '../data/hosts'
import type { TStory } from '../types/TStory'

/** 与数据层故事结构一致（见 AGENTS.md / TECH_DESIGN.md） */
export type Story = TStory

function normalizeAnswer(raw: string): string {
  const t = raw.trim()
  const m = t.match(/(是|否|无关)/)
  if (m) return m[1]
  return '无关'
}

function joinApiChat(base: string): string {
  const b = base.replace(/\/+$/, '')
  return `${b}/api/chat`
}

function getChatUrl(): string {
  const full = (import.meta.env.VITE_API_CHAT_URL ?? '').trim()
  if (full) return full
  const base = (import.meta.env.VITE_API_URL ?? '').trim()
  if (base) return joinApiChat(base)
  // 开发：Vite 代理 /api → 后端；生产未配 env：默认同源 /api/chat（同域部署 / Nginx）
  return '/api/chat'
}

type TChatOk = { answer: string }
type TChatErr = { error?: string; message?: string }

function formatBackendError(status: number, data: TChatErr): string {
  const code = data.error
  const msg = typeof data.message === 'string' ? data.message : ''

  // 仅当后端明确返回该错误码时才提示「未配 Key」，避免把所有 503 误判成缺 Key
  if (code === 'MISSING_API_KEY') {
    return (
      msg ||
      '后端未读取到 DEEPSEEK_API_KEY：请在 server 目录新建或编辑 .env（不是 .env.example），添加一行 DEEPSEEK_API_KEY=你的密钥（不要写在 frontend/.env），保存后重启后端。'
    )
  }
  if (code === 'NETWORK_ERROR' || code === 'DEEPSEEK_ERROR') {
    return msg || '模型服务暂时不可用，请稍后重试。'
  }
  if (code === 'INVALID_QUESTION' || code === 'INVALID_STORY' || code === 'INVALID_STORY_FIELDS') {
    return msg || '请求参数不正确。'
  }
  if (code === 'INVALID_JSON') {
    return msg || '请求格式错误。'
  }
  if (code === 'EMPTY_CONTENT' || code === 'INVALID_RESPONSE') {
    return msg || '模型返回异常，请重试。'
  }
  if (status >= 500) {
    return msg || '服务器异常，请稍后重试。'
  }
  return msg || `请求失败（HTTP ${status}）`
}

/**
 * 通过后端 POST /api/chat 获取主持人回答（是 / 否 / 无关）。
 * - 开发：默认 `/api/chat`（经 Vite 代理到后端）
 * - 生产：与页面同域时可用默认 `/api/chat`；前后端分域时构建前设置其一即可：
 *   - `VITE_API_URL`：API 根地址，无尾斜杠，如 `https://xxx.up.railway.app` → 请求 `${VITE_API_URL}/api/chat`
 *   - `VITE_API_CHAT_URL`：完整 POST 地址，如 `https://xxx.up.railway.app/api/chat`（优先级高于 VITE_API_URL）
 */
export async function askAI(question: string, story: Story): Promise<string> {
  const trimmed = question.trim()
  if (!trimmed) {
    throw new Error('问题不能为空')
  }

  const url = getChatUrl()
  const host = getHostForStory(story)

  let res: Response
  try {
    res = await fetch(url, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        question: trimmed,
        story: {
          id: story.id,
          title: story.title,
          difficulty: story.difficulty,
          surface: story.surface,
          bottom: story.bottom,
        },
        host: {
          id: host.id,
          name: host.name,
          epithet: host.epithet,
          promptCue: host.promptCue,
        },
      }),
    })
  } catch (e) {
    if (e instanceof TypeError) {
      const hint = import.meta.env.DEV
        ? '请确认已执行根目录 npm run dev，或单独执行 npm run server:dev；Vite 会将 /api 代理到 :3000。'
        : '请确认已配置 VITE_API_URL 或 VITE_API_CHAT_URL（前后端分域部署时必填），且后端 CORS 已放行你的前端域名。'
      throw new Error(`无法连接后端：${hint}`)
    }
    throw e
  }

  let data: TChatOk & TChatErr
  try {
    data = (await res.json()) as TChatOk & TChatErr
  } catch {
    throw new Error(`后端返回非 JSON（HTTP ${res.status}）`)
  }

  if (!res.ok) {
    throw new Error(formatBackendError(res.status, data))
  }

  const raw = data.answer
  if (typeof raw !== 'string' || !raw.trim()) {
    throw new Error('后端响应缺少 answer 字段')
  }

  return normalizeAnswer(raw)
}
