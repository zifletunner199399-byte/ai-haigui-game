import { existsSync } from 'node:fs'
import { dirname, resolve } from 'node:path'
import { fileURLToPath } from 'node:url'
import dotenv from 'dotenv'
import { createApp } from './src/app.js'

const serverDir = dirname(fileURLToPath(import.meta.url))
const envFiles = [
  resolve(serverDir, '.env.local'),
  resolve(serverDir, '.env'),
  resolve(serverDir, '../.env.local'),
  resolve(serverDir, '../.env'),
]

const loadedEnvFiles = envFiles.filter((file) => {
  if (!existsSync(file)) return false
  dotenv.config({ path: file, override: false })
  return true
})

const PORT = Number(process.env.PORT) || 3000
/** 日志里展示的主机名（监听仍为默认，本机与局域网可访问） */
const DISPLAY_HOST = process.env.PUBLIC_HOST || 'localhost'

const app = createApp()

app.listen(PORT, () => {
  console.log(`Server is running at http://${DISPLAY_HOST}:${PORT}`)
  console.log(
    `Env files: ${loadedEnvFiles.length ? loadedEnvFiles.join(', ') : '(none)'}`,
  )
  console.log(
    `DeepSeek key: ${process.env.DEEPSEEK_API_KEY?.trim() ? 'loaded' : 'missing'}`,
  )
  console.log('GET  /           -> 服务信息')
  console.log('GET  /api/docs   -> 接口文档（OpenAPI JSON）')
  console.log('GET  /api/test   -> 测试')
  console.log('POST /api/chat   -> AI 对话')
})
