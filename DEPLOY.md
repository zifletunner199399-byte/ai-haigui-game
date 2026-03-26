# AI海龟汤 — 部署与上线指南

本文档与仓库内 `deploy/`、`server/.env.example`、`frontend/.env.example` 配套使用。

---

## 1. 当前项目部署体检（摘要）

| 项 | 结论 |
|----|------|
| 结构 | **合理**：`frontend/`（Vite SPA）+ `server/`（Express API）分离，密钥在后端，符合上线要求。 |
| 已具备 | 根目录脚本、`server` 读 `.env`、CORS 可配 `FRONTEND_ORIGIN`、前端 `VITE_API_CHAT_URL` 可选。 |
| 本次已补 | 生产默认同源 `/api/chat`、可选 `STATIC_DIST` 由 Node 托管前端、`trust proxy`、根 `.gitignore`、`deploy/nginx.example.conf`、`scripts/verify-static.mjs`、`DEPLOY.md`。 |

---

## 2. 部署方案对比

| 方案 | 前端 | 后端 | 大陆访问 | 备案 | 成本 | 优点 | 缺点 | 阶段 |
|------|------|------|----------|------|------|------|------|------|
| **A 国内云单机（默认：腾讯云轻量）** | 同机 Nginx 静态目录 或 Node `STATIC_DIST` | 同机 Node + PM2/systemd | **好** | **80/443 面向公众一般需备案** | 轻量机 ~几十元/月 | 延迟低、备案/证书同控制台 | 需运维 Nginx/证书 | **正式 / 长期** |
| **B 静态托管 + 云函数/容器 API** | 腾讯云 COS+CDN / 阿里云 OSS / 又拍等静态托管 | 腾讯云轻量 / 阿里云 FC / 自建 VPS 仅跑 API | **较好**（静态走 CDN） | 自定义域名在**大陆 CDN 常需备案** | 按量+存储 | 前后端解耦、扩缩容灵活 | 配置项多、CORS 与域名要配对 | **成长型产品** |
| **C 海外临时** | Cloudflare Pages / Netlify 等 | Railway / Fly.io / 海外 VPS | **大陆不稳定**（延迟/偶发不可达） | **一般不要求 ICP** | 常有免费档 | 上线快、适合演示 | 合规与体验风险 | **短期测试 / 海外用户** |

> **备案说明**：在中国大陆，使用**国内机房**对**公网提供网站服务**（尤其 80/443 + 自有域名）通常需要 **ICP 备案**。仅 SSH 登录服务器做内测、或使用**境外服务器 + 未指向备案域名**的临时方案，不在此列但**大陆访问质量不保证**。

---

## 3. 最推荐方案（现阶段）

**推荐：方案 A — 腾讯云轻量应用服务器（Lighthouse）统一部署**（亦适用于同架构的腾讯云 CVM，步骤类似）

- **前端**：Nginx 托管 `frontend/dist`（推荐），或由 Node 设置 `STATIC_DIST` 托管（少开一个服务类型，适合极简）。
- **后端**：本仓库 `server`，监听 `127.0.0.1:3000`，Nginx 将 `/api/` 反代到该端口。
- **理由**：大陆访问稳定、与腾讯云备案/证书/DNS 同一控制台、成本低；API Key 仅存在于服务器 `server/.env`；后续加登录/支付可仍在腾讯云内扩展。

**腾讯云入口（官方）：**

- [轻量应用服务器](https://cloud.tencent.com/product/lighthouse)  
- [网站备案](https://cloud.tencent.com/product/ba)  
- [SSL 证书](https://cloud.tencent.com/product/ssl)（可配合 Nginx 启用 HTTPS）

---

## 4. 最推荐方案 — 详细执行步骤

### 4.1 准备

- 一台 **腾讯云轻量应用服务器**（或 CVM），系统推荐 **Ubuntu 22.04 LTS**，安全组/防火墙开放 **22 / 80 / 443**（按需）。
- 一个 **已备案域名**（若面向大陆公众且使用**国内**轻量节点 + 自有域名提供网站服务）。
- **DeepSeek API Key**（仅写在服务器，勿提交 Git）。

### 4.2 注册 / 购买（腾讯云）

1. 登录 [腾讯云控制台](https://console.cloud.tencent.com/)，进入 **轻量应用服务器**，**创建实例**：地域选离用户近的大陆节点，镜像选 **Ubuntu 22.04 LTS**（或 Debian 12 等），套餐按流量/带宽需求选择即可。  
2. 在轻量 **防火墙** 中放通 **TCP 22、80、443**（22 用于 SSH，80/443 用于网站）。  
3. 若使用 **自有域名** 对大陆用户提供 **HTTP/HTTPS 网站**，请在腾讯云办理 **[网站备案](https://cloud.tencent.com/product/ba)**，并在 **DNS 解析** 将域名指向该实例公网 IP。  
4. （可选）在 **SSL 证书** 申请免费证书，下载 Nginx 格式证书，供下文 Nginx 配置 `ssl_certificate` 使用。

### 4.3 服务器上：安装环境

```bash
# Node.js 20+（示例：使用 nvm）
curl -fsSL https://raw.githubusercontent.com/nvm-sh/nvm/v0.40.1/install.sh | bash
source ~/.bashrc
nvm install 20

# Nginx
sudo apt update && sudo apt install -y nginx
```

### 4.4 拉代码与依赖

```bash
sudo mkdir -p /var/www/ai-haigui && sudo chown $USER:$USER /var/www/ai-haigui
cd /var/www/ai-haigui
git clone <你的仓库> .
cd ai-haigui-game   # 若仓库根目录名不同请调整
npm run build --prefix frontend
cd server && npm ci --omit=dev && cd ..
```

### 4.5 配置环境变量（后端）

```bash
cp server/.env.example server/.env
nano server/.env
```

至少填写：

- `DEEPSEEK_API_KEY=...`
- `NODE_ENV=production`
- `FRONTEND_ORIGIN=https://你的域名`（多个用英文逗号分隔，**必须与浏览器地址栏一致**）

若 **Nginx 托管静态资源**（推荐），**不要**设置 `STATIC_DIST`，让 Node 只提供 API。

### 4.6 Nginx

```bash
sudo cp deploy/nginx.example.conf /etc/nginx/sites-available/ai-haigui.conf
# 编辑其中 server_name、root（指向前端 dist 绝对路径）、ssl 证书路径
sudo ln -sf /etc/nginx/sites-available/ai-haigui.conf /etc/nginx/sites-enabled/
sudo nginx -t && sudo systemctl reload nginx
```

`root` 示例：`/var/www/ai-haigui/ai-haigui-game/frontend/dist`（按实际路径改）。

### 4.7 进程守护（PM2 示例）

```bash
sudo npm i -g pm2
cd /var/www/ai-haigui/ai-haigui-game
cp deploy/ecosystem.config.cjs.example server/ecosystem.config.cjs
# 编辑 cwd、FRONTEND_ORIGIN；STATIC_DIST 留空（由 Nginx 出静态）
cd server && pm2 start ecosystem.config.cjs && pm2 save && pm2 startup
```

### 4.8 验证

见下文「7. 上线后验证清单」。

---

## 5. 本仓库已修改 / 新增文件清单

| 路径 | 内容 | 原因 |
|------|------|------|
| `frontend/src/api/api.ts` | 生产默认 `/api/chat`，去掉写死 localhost | 生产同源反代；跨域部署用 `VITE_API_CHAT_URL` |
| `server/src/serveFrontend.js` | 新增：可选 `STATIC_DIST` 静态托管 + SPA 回退 | 单机同进程部署时可不配 Nginx |
| `server/src/app.js` | `trust proxy`、`STATIC_DIST` 时根路径交给前端、挂载静态 | 反代后 IP/HTTPS 正确；一体化部署 |
| `server/package.json` | `start:prod` 脚本 | 生产环境变量示例（Linux） |
| `package.json` | `build:prod`、`start:prod`、`verify:static` | 根目录一键习惯 |
| `.gitignore`（根） | 统一忽略 `node_modules`、`.env`、`dist` | 防密钥与构建产物入库 |
| `server/.env.example` | 补充 `NODE_ENV`、`STATIC_DIST` 说明 | 运维对照 |
| `frontend/.env.example` | 说明 `VITE_API_CHAT_URL` 使用场景 | 前后端分离域名时构建注入 |
| `frontend/index.html` | 标题改为「AI海龟汤」 | 浏览器标签与分享 |
| `deploy/nginx.example.conf` | Nginx 反代 + 静态 + `/api/` | 大陆主流上线方式 |
| `deploy/ecosystem.config.cjs.example` | PM2 示例 | 守护 Node 进程 |
| `scripts/verify-static.mjs` | 本地验证 STATIC_DIST | CI/发布前自检 |
| `DEPLOY.md` | 本文档 | 可复制的上线说明 |

---

## 6. 短期测试上线方案（少备案、尽快能访问）

**做法**：购买 **境外**（香港/新加坡/美西等）VPS，**不绑需备案的大陆备案域名**（可用境外 DNS 子域名或纯 IP 访问测试）。

1. 同上安装 Node，**可不装 Nginx**，使用 **Node + STATIC_DIST**：
   - `server/.env`：`STATIC_DIST=../frontend/dist`（相对 `server` 工作目录），`FRONTEND_ORIGIN` 可先填 `http://服务器公网IP:端口` 若你从浏览器直连（不推荐长期）或填你实际访问前端的来源。
2. 更简单测试：服务器上 `npm run build --prefix frontend`，`cd server`，`STATIC_DIST=../frontend/dist NODE_ENV=production npm start`，防火墙开放 `3000`，浏览器访问 `http://IP:3000`。
3. **风险**：大陆访问可能慢或被干扰；无 HTTPS 时密钥传输风险（仅内部演示可接受）。
4. **迁移**：域名解析改到国内机器、完成备案 → 按第 4 节换 Nginx + HTTPS；前端重新构建时若 API 换域名，设置 `VITE_API_CHAT_URL` 后再 `npm run build`。

---

## 7. 上线后验证清单

- [ ] `curl -sS https://你的域名/health` 返回 `ok`（若 Nginx 未暴露 `/health`，可改为 `curl http://127.0.0.1:3000/health` 在服务器本机测）。
- [ ] `curl -sS https://你的域名/api/test` 返回 JSON 且 `deepseekConfigured: true`（表示读到 Key）。
- [ ] 浏览器打开首页 → 选故事 → 提问 → 收到 **是/否/无关**。
- [ ] 浏览器开发者工具 → Network：请求 **不得** 出现在前端 JS 里的 DeepSeek Key；仅应看到对 **同源 `/api/chat`** 或你配置的 `VITE_API_CHAT_URL` 的 POST。
- [ ] 直接刷新子路由（如 `/game/easy-01`）不出现 404（Nginx `try_files` 或 `STATIC_DIST` SPA 回退生效）。

本地模拟一体化托管：

```bash
npm run build
npm run verify:static
```

---

## 8. 常见报错与排查

| 现象 | 可能原因 | 处理 |
|------|----------|------|
| 前端「无法连接后端」 | Nginx 未反代 `/api` 或 Node 未启动 | `curl` 本机 `:3000/api/test`；查 Nginx `error.log` |
| CORS 报错 | `FRONTEND_ORIGIN` 未含当前页面来源（含协议与端口） | 与地址栏完全一致，多个用逗号分隔 |
| `MISSING_API_KEY` | 服务器未加载 `server/.env` | 确认文件在 `server/` 目录、重启进程 |
| 刷新子路由 404 | 静态托管未回退 `index.html` | 检查 Nginx `try_files` 或启用 `STATIC_DIST` |
| 大陆打不开海外 VPS | 运营商路由或政策 | 迁到国内机房 + 备案域名 |

---

## 附：前端 API 地址小结

| 场景 | 配置 |
|------|------|
| 开发 | 不设 `VITE_API_CHAT_URL`，走 Vite 代理 `/api/chat` |
| 生产，同域（推荐） | 不设 `VITE_API_CHAT_URL`，构建产物请求 `/api/chat` |
| 生产，`api.xxx.com` 与 `www.xxx.com` 分离 | 构建前设 `VITE_API_CHAT_URL=https://api.xxx.com/api/chat`，后端 CORS 增加 `https://www.xxx.com` |

## 附：后端关键环境变量

```bash
DEEPSEEK_API_KEY=sk-...
NODE_ENV=production
PORT=3000
FRONTEND_ORIGIN=https://www.example.com,https://example.com
# 可选：由 Node 托管前端时
# STATIC_DIST=../frontend/dist
```

---

*文档版本与仓库代码同步维护；若你使用 Docker/K8s，可在本方案基础上自行封装镜像，核心不变：密钥仅在服务端、对外只暴露 `/api/chat` 等 API。*
