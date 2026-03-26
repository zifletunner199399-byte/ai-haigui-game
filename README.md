# AI海龟汤

React + TypeScript + Vite 前端，Node.js + Express 后端，DeepSeek 主持「是 / 否 / 无关」海龟汤玩法。密钥仅在后端 `server/.env`，勿提交到 Git。

## 本地开发

```bash
# 安装依赖（前后端各自一次）
cd frontend && npm install && cd ..
cd server && npm install && cd ..

# 在 server/.env 配置 DEEPSEEK_API_KEY（可复制 server/.env.example）

# 根目录同时起前端 + 后端（Vite 将 /api 代理到 :3000）
npm run dev
```

浏览器访问终端里 Vite 打印的地址（一般为 `http://localhost:5173`）。

常用脚本：`npm run frontend:dev`、`npm run server:dev`、`npm run build`（仅构建前端）。

## 测试上线（GitHub + Vercel + Railway/Render）

快速拿 **公网链接** 做演示/打卡（**大陆访问不保证速度**）：前后端分域部署，前端用环境变量 **`VITE_API_URL`** 指向后端根地址，密钥只在服务端。

完整步骤见 **[DEPLOY-TEST.md](./DEPLOY-TEST.md)**（含 Git 推送、Vercel、Railway/Render、联调与排错）。仓库内已含 **`frontend/vercel.json`**（SPA 路由）、**`deploy/render-web.example.yaml`**（Render 示例）。

## 上线部署（推荐：腾讯云）

**默认按「腾讯云 + 国内访问」来写**：一台 **腾讯云轻量应用服务器**，同机 **Nginx** 托管前端静态资源，**Node** 只跑 API，`/api` 由 Nginx 反代到本机端口。**面向大陆用户且使用国内机房与自有域名时，一般需要完成 [ICP 备案](https://cloud.tencent.com/product/ba)。**

完整步骤、环境变量、Nginx/PM2 示例与验证清单见 **[DEPLOY.md](./DEPLOY.md)**。仓库内还有：

- `deploy/nginx.example.conf` — Nginx 配置模板  
- `deploy/ecosystem.config.cjs.example` — PM2 模板  
- `npm run verify:static` — 本地验证「Node 托管构建产物」是否可用  

### 腾讯云侧你要做的事（极简清单）

1. 购买 **[轻量应用服务器](https://cloud.tencent.com/product/lighthouse)**（镜像选 Ubuntu 22.04 等），在安全/防火墙中放通 **22、80、443**。  
2. （若用域名对外提供网站）在腾讯云完成 **备案** 与 **DNS 解析** 到服务器。  
3. 服务器上按 **DEPLOY.md** 安装 Node、Nginx，拉代码、`npm run build`、`server/.env` 配好 Key 与 `FRONTEND_ORIGIN`，启动 Node 并配置 Nginx。  
4. HTTPS 可使用 **腾讯云 SSL 证书**（控制台申请免费证书）或 Let’s Encrypt，按 DEPLOY.md 填证书路径。

更细的命令与路径以 **DEPLOY.md** 为准。

## 其他文档

- 产品/协作：`AGENTS.md`、`ai-turtle-soup-game-prd-v1.0.md` 等（若仓库中有）  
- 前端脚手架说明：`frontend/README.md`  
