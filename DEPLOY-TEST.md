# AI海龟汤 — 测试上线方案（GitHub + Vercel + Railway/Render）

面向：**快速公网链接**、演示与打卡；**不写死**国内/海外结构，后续可迁腾讯云或小程序。

配套代码约定：

- 前端通过 **`VITE_API_URL`**（根地址）或 **`VITE_API_CHAT_URL`**（完整 URL）连接后端；本地仍用 Vite 代理 `/api/chat`。
- 后端密钥只在 **`DEEPSEEK_API_KEY`**（部署平台环境变量）；CORS 用 **`FRONTEND_ORIGIN`**，测试期可开 **`CORS_ALLOW_VERCEL=true`** 放行所有 `https://*.vercel.app`。
- 仓库内：`frontend/vercel.json`（SPA 路由）、`deploy/render-web.example.yaml`（Render 示例）。

---

## 1. 推荐方案（测试上线）

| 项 | 选择 |
|----|------|
| **前端** | **Vercel**（连接 GitHub，`frontend` 为根目录，自动构建） |
| **后端** | **Railway** 或 **Render**（连接同一仓库，`server` 为根目录） |
| **费用** | 均有免费额度；Railway/Render 免费档可能睡眠或限额，适合测试 |
| **难度** | 低： mostly 点选 + 填环境变量 |
| **国内访问** | **不保证**：海外 CDN/节点，大陆用户可能 **慢、偶发超时**；正式面向国内请迁 **DEPLOY.md（腾讯云）** |

**推荐组合**：GitHub 代码 → **Railway** 部署 `server` → 复制公网 URL → **Vercel** 部署 `frontend`，环境变量 `VITE_API_URL=https://（Railway 域名，无尾斜杠）`。

---

## 2. GitHub 推送步骤

在**项目根目录**（含 `frontend/`、`server/` 的那一层）执行：

```bash
git init
git branch -M main
git add .
git status   # 确认没有 .env、node_modules、dist
git commit -m "chore: initial commit for deploy"
```

在 GitHub 新建空仓库（不要勾选自动添加 README），然后：

```bash
git remote add origin https://github.com/你的用户名/你的仓库名.git
git push -u origin main
```

**不要提交的文件**（根目录 `.gitignore` 已覆盖）：

- `server/.env`、`frontend/.env`（含密钥或本地配置）
- `node_modules`、`frontend/dist`

**需要入库的文件**：`server/.env.example`、`frontend/.env.example`、`vercel.json`、`DEPLOY-TEST.md` 等。

---

## 3. 前端部署（Vite / Vercel）

### 3.1 构建配置检查

- `frontend/package.json` 已有 `"build": "tsc -b && vite build"`，输出目录 **`dist`**，无需改 `vite.config` 即可用于 Vercel。

### 3.2 环境变量（VITE_API_URL）

| 变量 | 含义 |
|------|------|
| **`VITE_API_URL`** | 后端 **根地址**，**不要**尾斜杠。实际请求：`${VITE_API_URL}/api/chat` |
| **`VITE_API_CHAT_URL`** | （可选）**完整** POST 地址；若设置则 **优先于** `VITE_API_URL` |

示例：`VITE_API_URL=https://ai-haigui-api-production-xxxx.up.railway.app`

**注意**：任何 `VITE_*` 会打进浏览器包，**绝不能**写 DeepSeek Key。

### 3.3 连接后端

代码已支持（`frontend/src/api/api.ts`）：先读 `VITE_API_CHAT_URL`，再读 `VITE_API_URL` + `/api/chat`，否则开发用 `/api/chat`（代理）、生产默认同源 `/api/chat`。

### 3.4 Vercel 操作步骤

1. 打开 [vercel.com](https://vercel.com)，用 GitHub 登录。  
2. **Add New Project** → 选中本仓库。  
3. **Root Directory** 选 **`frontend`**（Edit → 选 frontend）。  
4. Framework Preset 选 **Vite**（通常自动识别）。  
5. **Environment Variables** 增加：  
   - `VITE_API_URL` = 你的 Railway/Render 后端根 URL（部署后端后再回来填，可先部署再 Redeploy）。  
6. Deploy。  
7. 记录前端地址，例如 `https://xxx.vercel.app`。

### 3.5 验证前端

- 浏览器打开 Vercel 地址，应能看到大厅。  
- 打开开发者工具 → **Network**，刷新后应有静态资源 200。  
- 若尚未配 `VITE_API_URL`，生产包会请求同源 `/api/chat` 并在 Vercel 上失败 —— **必须**配置并重部署。

---

## 4. 后端部署（Node / Railway 或 Render）

### 4.1 package.json scripts（已具备）

`server/package.json`：

- **`npm start`** → `node server.js`（平台应使用此命令）  
- **`npm run dev`** → 本地 watch

Railway/Render 会注入 **`PORT`**，`server/server.js` 已使用 `process.env.PORT`，无需改代码。

### 4.2 环境变量

在 **Railway / Render 面板** 配置（不要写进仓库）：

| 变量 | 必填 | 说明 |
|------|------|------|
| **`DEEPSEEK_API_KEY`** | 是 | DeepSeek 密钥 |
| **`NODE_ENV`** | 建议 | `production` |
| **`FRONTEND_ORIGIN`** | 强烈建议 | 你的 Vercel 地址，如 `https://xxx.vercel.app`（多个用英文逗号） |
| **`CORS_ALLOW_VERCEL`** | 测试可选 | `true`：允许所有 `https://*.vercel.app`（方便 Preview 链接；生产可关） |
| `DEEPSEEK_API_BASE_URL` | 否 | 默认 `https://api.deepseek.com/v1` |
| `DEEPSEEK_MODEL` | 否 | 默认 `deepseek-chat` |

**不要**在 PaaS 上设置 `STATIC_DIST`（前后端分离时由 Vercel 出静态）。

### 4.3 CORS 说明

逻辑在 `server/src/corsPolicy.js`：`FRONTEND_ORIGIN` 列表 + 可选 `CORS_ALLOW_VERCEL`。

### 4.4 Railway 步骤（示例）

1. [railway.app](https://railway.app) → New Project → Deploy from GitHub → 选本仓库。  
2. 添加 **Service** → 设置 **Root Directory** 为 **`server`**。  
3. **Variables** 里添加上表变量。  
4. **Settings** → Generate Domain，得到 `https://xxxx.up.railway.app`。  
5. 把该 URL（无尾斜杠）填回 Vercel 的 **`VITE_API_URL`**，**Redeploy** 前端。

### 4.5 Render 步骤（示例）

1. [render.com](https://render.com) → New **Web Service**，连接 GitHub。  
2. **Root Directory**：`server`  
3. **Build**：`npm install`；**Start**：`npm start`  
4. 可参考仓库 `deploy/render-web.example.yaml` 作为 Blueprint。  
5. 环境变量同上；健康检查路径可用 **`/health`**。  
6. 将 Render 提供的 `https://xxx.onrender.com` 填到 Vercel **`VITE_API_URL`**。

### 4.6 验证接口

在浏览器或终端：

```bash
curl -sS "https://你的后端域名/api/test"
```

应返回 JSON，`deepseekConfigured: true` 表示读到 Key。

```bash
curl -sS -X POST "https://你的后端域名/api/chat" \
  -H "Content-Type: application/json" \
  -H "Origin: https://你的vercel域名" \
  -d '{"question":"测试","story":{"surface":"汤面","bottom":"汤底"}}'
```

应返回 `{"answer":"是"}` 或 `否` / `无关`（视模型而定）。

---

## 5. 联调验证（线上）

1. **前端** Vercel 环境变量已设 **`VITE_API_URL`** = 后端根地址（无 `/api/chat`）。  
2. **后端** `FRONTEND_ORIGIN` 含 Vercel 生产域，或 **`CORS_ALLOW_VERCEL=true`**。  
3. 浏览器打开 Vercel 站点 → 任选故事 → 提问 → 应收到 **是/否/无关**。  
4. DevTools → **Network** → 选中 `chat` 请求：Request URL 应为 `https://后端.../api/chat`，且 **无** API Key。

**避免 localhost**：生产构建**不要**把 `VITE_API_URL` 设为 `http://localhost:3000`（用户浏览器访问不到你的本机）。

---

## 6. 常见报错与解决

| 现象 | 处理 |
|------|------|
| CORS policy blocked | 后端增加 `FRONTEND_ORIGIN=https://你的.vercel.app` 或设 `CORS_ALLOW_VERCEL=true` 后重启/重部署 |
| Failed to fetch / 网络错误 | 检查 `VITE_API_URL` 是否漏 `https://`、是否多写了 `/api/chat`（应只写根） |
| MISSING_API_KEY | 在 Railway/Render 配置 `DEEPSEEK_API_KEY`，勿写进前端 |
| 前端空白 404（刷新子页） | 确认已部署 `frontend/vercel.json` 的 SPA rewrites |
| 大陆特别慢 | 预期内；迁国内见 **DEPLOY.md** |

---

## 7. 未来迁移建议

| 目标 | 做法 |
|------|------|
| **国内服务器（腾讯云等）** | 见根目录 **[DEPLOY.md](./DEPLOY.md)**：Nginx 静态 + 反代 `/api`；前端构建时可 **不设** `VITE_API_URL`，用同源 `/api/chat`。 |
| **微信小程序** | 小程序请求 **合法域名** 需配置为你的 **HTTPS API 域名**；后端仍是本 `server`，可加微信 `code` 换 `openid` 等路由，**不必**改海龟汤 `POST /api/chat` 契约。 |
| **结构** | API 路径保持 **`/api/chat`**，密钥只在服务端；前端始终通过 **环境变量** 切换基址，避免写死域名。 |

---

**小结**：测试链路 = **GitHub → Railway/Render（server）→ Vercel（frontend + `VITE_API_URL`）**；国内正式用户请再按 **DEPLOY.md** 迁腾讯云。
