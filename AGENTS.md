# AI海龟汤游戏开发指令（AGENTS.md）

## 一、项目概述

这是一个基于 React + TypeScript + Tailwind CSS 的AI海龟汤游戏网站。

核心玩法：
- 用户看到“汤面”（故事开头）
- 通过提问进行推理
- AI只能回答：是 / 否 / 无关
- 用户最终推理出“汤底”（完整故事）

⚠️ 核心原则：
本项目的核心不是UI，而是AI回答逻辑的稳定性。

---

## 二、开发目标（优先级）

### MVP阶段（必须优先完成）
1. 游戏大厅页面（故事列表）
2. 游戏页面（聊天问答）
3. AI问答功能（是 / 否 / 无关）
4. 汤底展示页面

❌ 禁止在MVP阶段实现：
- 登录系统
- 排行榜
- 多人模式
- 复杂动画

---

## 三、技术规范

### 技术栈
- React + TypeScript + Vite
- Tailwind CSS
- React Hooks（useState, useContext）
- React Router

---

### 代码规范

- 使用函数式组件
- 组件名使用 PascalCase
- 变量/函数使用 camelCase
- 常量使用 UPPER_SNAKE_CASE
- 类型定义以 T 开头（如 TStory）

---

## 四、项目结构规范
src/
├── components/
│ ├── GameCard.tsx
│ ├── ChatBox.tsx
│ ├── Message.tsx
│ ├── StoryReveal.tsx
│
├── pages/
│ ├── Home.tsx
│ ├── Game.tsx
│ ├── Result.tsx
│
├── data/
│ └── stories.ts
│
├── App.tsx
└── main.tsx
src/
├── components/
│ ├── GameCard.tsx
│ ├── ChatBox.tsx
│ ├── Message.tsx
│ ├── StoryReveal.tsx
│
├── pages/
│ ├── Home.tsx
│ ├── Game.tsx
│ ├── Result.tsx
│
├── data/
│ └── stories.ts
│
├── App.tsx
└── main.tsx
type TMessage = {
  id: string
  role: 'user' | 'assistant'
  content: string
  timestamp: number
}
六、AI调用规则（最重要）

AI必须严格遵守以下规则：

1. 输出限制（强制）

AI只能输出以下三种之一：

是
否
无关

❌ 禁止：

解释
多余文字
暴露汤底
输出句子
2. 判断逻辑
与汤底一致 → 是
与汤底矛盾 → 否
无法判断或无关 → 无关
3. Prompt模板（必须使用）
你是一个海龟汤游戏的主持人。

当前故事的汤面是：{surface}
故事的汤底是：{bottom}

玩家会向你提问，你只能回答以下三种之一：
- 是
- 否
- 无关

判断规则：
- 与汤底一致 → 是
- 与汤底矛盾 → 否
- 无法判断或不相关 → 无关

注意：
1. 只允许输出一个词
2. 不允许解释
3. 不允许透露汤底
4. 不允许扩展内容

玩家问：{question}
请回答：
七、UI设计要求
整体风格：深色（bg-slate-900）
强调色：金色（text-amber-400）
圆角：rounded-lg
阴影：shadow-lg
八、开发原则
优先实现功能，不做过度设计
保持代码简单清晰
组件可复用
先跑通流程，再优化
九、安全要求
API Key 不允许写死在代码中
使用环境变量（.env）
不在前端暴露敏感信息
十、测试要求
每个功能完成后必须手动测试
确保移动端正常显示
验证AI回答是否符合规则（是/否/无关）
十一、重要提醒

如果出现以下问题，必须优先修复：

AI回答不符合规则
UI无法正常交互
游戏流程中断

优先级：

AI逻辑 > 游戏流程 > UI效果