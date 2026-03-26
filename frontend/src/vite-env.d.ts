/// <reference types="vite/client" />

interface ImportMetaEnv {
  /** API 根地址（无尾斜杠），生产分域时与 VITE_API_CHAT_URL 二选一；实际请求 `${VITE_API_URL}/api/chat` */
  readonly VITE_API_URL?: string
  /** 完整聊天 POST 地址；若设置则优先于 VITE_API_URL */
  readonly VITE_API_CHAT_URL?: string
}

interface ImportMeta {
  readonly env: ImportMetaEnv
}
