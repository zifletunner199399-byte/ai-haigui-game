/**
 * AGENTS.md 规定的主持人 Prompt 模板（必须一致）
 * @param {string} question
 * @param {{ surface: string; bottom: string }} story
 * @param {{ promptCue?: string } | null | undefined} [host]
 */
export function buildHostPrompt(question, story, host) {
  const hostBlock =
    host &&
    typeof host === 'object' &&
    typeof host.promptCue === 'string' &&
    host.promptCue.trim()
      ? `${host.promptCue.trim()}\n\n`
      : ''

  return `${hostBlock}你是一个海龟汤游戏的主持人。

当前故事的汤面是：${story.surface}
故事的汤底是：${story.bottom}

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

玩家问：${question}
请回答：`
}
