/**
 * 项目结构 Project Structure (建议)
 * 
 * ai-turtle-soup-game/
 * ├── public/                # 静态资源（favicon、图片等）
 * ├── src/
 * │   ├── assets/            # 图片、音频等静态资源
 * │   ├── components/        # 复用型组件（按钮、卡片等）
 * │   ├── pages/             # 页面级组件（大厅、游戏、结果页）
 * │   ├── hooks/             # 自定义 React Hooks
 * │   ├── context/           # 全局 Context（如GameContext）
 * │   ├── api/               # 与AI/后端交互模块
 * │   ├── utils/             # 工具函数
 * │   ├── App.tsx            # App入口
 * │   ├── main.tsx           # Vite入口
 * │   └── index.css          # 全局样式（包含Tailwind引入）
 * ├── package.json
 * ├── tailwind.config.js
 * ├── tsconfig.json
 * └── vite.config.ts
 * 
 * 后期如需加后端，可新增 server/ 下层（Node.js/Express）。
 */

/**
 * 数据模型 Data Models
 */

// 海龟汤故事
export interface Story {
  id: string;
  title: string;
  difficulty: 'easy' | 'medium' | 'hard';
  surface: string; // 汤面
  bottom: string;  // 汤底
}

// 对话消息
export interface Message {
  id: string;
  role: 'user' | 'assistant';
  content: string;
  timestamp: number;
}

/**
 * 核心流程 Core Game Flow (伪代码描述)
 * 
 * 1. 玩家进入游戏大厅
 * 2. 选择一个海龟汤故事
 * 3. 进入游戏页面，显示汤面
 * 4. 玩家输入问题
 * 5. 前端调用AI API
 * 6. AI根据汤底返回：是 / 否 / 无关
 * 7. 显示对话记录
 * 8. 循环提问，直到玩家结束
 * 9. 点击“查看汤底”
 * 10. 显示完整故事并可重新开始
 */

/**
 * AI Prompt设计（核心）
 *
 * 你是一个海龟汤游戏的主持人。
 * 
 * 当前故事的汤面是：{surface}
 * 故事的汤底是：{bottom}
 * 
 * 玩家会向你提问，你只能回答以下三种之一：
 * 
 * "是"
 * "否"
 * "无关"
 * 
 * 判断规则：
 * 与汤底一致 → 是
 * 与汤底矛盾 → 否
 * 无法判断或不相关 → 无关
 * 
 * 注意：
 * 严格根据汤底判断
 * 不允许额外推理
 * 不允许解释
 * 不允许透露汤底
 * 只能输出一个词
 * 
 * 玩家问：{question}
 * 请回答：
 */