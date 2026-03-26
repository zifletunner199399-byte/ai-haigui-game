/**
 * 将 DeepSeek / 业务错误映射为 HTTP 响应；已写入响应时返回 true
 * @param {import('express').Response} res
 * @param {unknown} e
 * @returns {boolean}
 */
export function sendChatError(res, e) {
  const code =
    e && typeof e === 'object' && 'code' in e ? /** @type {{ code?: string }} */ (e).code : undefined
  const message = e instanceof Error ? e.message : '服务器内部错误'

  if (code === 'MISSING_API_KEY') {
    res.status(503).json({
      error: 'MISSING_API_KEY',
      message:
        '未配置 DEEPSEEK_API_KEY：请确认写在 server/.env（不是 .env.example）或当前启动终端的环境变量中。',
    })
    return true
  }

  if (code === 'NETWORK_ERROR') {
    res.status(502).json({ error: 'NETWORK_ERROR', message })
    return true
  }

  if (code === 'DEEPSEEK_HTTP_ERROR') {
    const status =
      e && typeof e === 'object' && 'status' in e
        ? Number(/** @type {{ status?: number }} */ (e).status)
        : 502
    res.status(status >= 400 && status < 600 ? status : 502).json({
      error: 'DEEPSEEK_ERROR',
      message,
    })
    return true
  }

  if (code === 'INVALID_RESPONSE' || code === 'EMPTY_CONTENT') {
    res.status(502).json({ error: code, message })
    return true
  }

  return false
}
