/**
 * @param {string} raw
 * @returns {'是' | '否' | '无关'}
 */
export function normalizeAnswer(raw) {
  const t = String(raw).trim()
  const m = t.match(/(是|否|无关)/)
  if (m) return /** @type {'是' | '否' | '无关'} */ (m[1])
  return '无关'
}

/**
 * @param {string} userPrompt
 * @returns {Promise<string>} 归一化后的「是 / 否 / 无关」
 */
export async function completeWithDeepSeek(userPrompt) {
  const apiKey = process.env.DEEPSEEK_API_KEY?.trim()
  if (!apiKey) {
    const err = new Error('未配置环境变量 DEEPSEEK_API_KEY')
    err.code = 'MISSING_API_KEY'
    throw err
  }

  const baseUrl = (
    process.env.DEEPSEEK_API_BASE_URL || 'https://api.deepseek.com/v1'
  ).replace(/\/$/, '')
  const model = process.env.DEEPSEEK_MODEL || 'deepseek-chat'
  const url = `${baseUrl}/chat/completions`

  let res
  try {
    res = await fetch(url, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        Authorization: `Bearer ${apiKey}`,
      },
      body: JSON.stringify({
        model,
        messages: [{ role: 'user', content: userPrompt }],
        temperature: 0,
        max_tokens: 16,
      }),
    })
  } catch (e) {
    const err = new Error(
      e instanceof Error ? e.message : '调用 DeepSeek 网络失败',
    )
    err.code = 'NETWORK_ERROR'
    throw err
  }

  let data
  try {
    data = await res.json()
  } catch {
    const err = new Error(`DeepSeek 返回非 JSON（HTTP ${res.status}）`)
    err.code = 'INVALID_RESPONSE'
    throw err
  }

  if (!res.ok) {
    const detail =
      typeof data?.error?.message === 'string'
        ? data.error.message
        : res.statusText || '请求失败'
    const err = new Error(detail)
    err.code = 'DEEPSEEK_HTTP_ERROR'
    err.status = res.status
    throw err
  }

  const raw = data?.choices?.[0]?.message?.content
  if (typeof raw !== 'string' || !raw.trim()) {
    const err = new Error('DeepSeek 响应内容为空')
    err.code = 'EMPTY_CONTENT'
    throw err
  }

  return normalizeAnswer(raw)
}
