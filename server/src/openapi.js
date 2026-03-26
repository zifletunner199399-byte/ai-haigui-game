/** OpenAPI 3.0 文档（供 GET /api/docs 返回） */
export function getOpenApiSpec() {
  return {
    openapi: '3.0.3',
    info: {
      title: 'AI海龟汤 API',
      version: '1.0.0',
      description:
        '海龟汤游戏后端：POST /api/chat 返回主持人回答（是 / 否 / 无关）。',
    },
    servers: [{ url: 'http://localhost:3000', description: '本地开发' }],
    paths: {
      '/': {
        get: {
          summary: '服务信息',
          responses: { 200: { description: 'JSON 服务说明' } },
        },
      },
      '/health': {
        get: {
          summary: '健康检查',
          responses: { 200: { description: '纯文本 ok' } },
        },
      },
      '/api/test': {
        get: {
          summary: '连通性测试',
          responses: {
            200: {
              description: 'ok + 时间戳',
              content: {
                'application/json': {
                  schema: {
                    type: 'object',
                    properties: {
                      ok: { type: 'boolean' },
                      message: { type: 'string' },
                      time: { type: 'string', format: 'date-time' },
                    },
                  },
                },
              },
            },
          },
        },
      },
      '/api/docs': {
        get: {
          summary: '本 OpenAPI 文档（JSON）',
          responses: { 200: { description: 'OpenAPI 3.0 JSON' } },
        },
      },
      '/api/chat': {
        post: {
          summary: 'AI 对话（DeepSeek）',
          requestBody: {
            required: true,
            content: {
              'application/json': {
                schema: {
                  type: 'object',
                  required: ['question', 'story'],
                  properties: {
                    question: {
                      type: 'string',
                      description: '玩家问题',
                    },
                    story: {
                      type: 'object',
                      required: ['surface', 'bottom'],
                      properties: {
                        id: { type: 'string' },
                        title: { type: 'string' },
                        difficulty: {
                          type: 'string',
                          enum: ['easy', 'medium', 'hard'],
                        },
                        surface: { type: 'string', description: '汤面' },
                        bottom: { type: 'string', description: '汤底' },
                      },
                    },
                    host: {
                      type: 'object',
                      description: '可选；汤主人设，仅影响 prompt 语气，回答仍须是/否/无关',
                      properties: {
                        id: { type: 'string' },
                        name: { type: 'string' },
                        epithet: { type: 'string' },
                        promptCue: { type: 'string' },
                      },
                    },
                  },
                },
              },
            },
          },
          responses: {
            200: {
              description: '成功',
              content: {
                'application/json': {
                  schema: {
                    type: 'object',
                    properties: {
                      answer: {
                        type: 'string',
                        enum: ['是', '否', '无关'],
                      },
                    },
                    required: ['answer'],
                  },
                },
              },
            },
            400: {
              description: '参数错误',
              content: {
                'application/json': {
                  schema: { $ref: '#/components/schemas/ErrorBody' },
                },
              },
            },
            502: { description: '上游或解析错误' },
            503: { description: '未配置 DEEPSEEK_API_KEY' },
            500: { description: '内部错误' },
          },
        },
      },
    },
    components: {
      schemas: {
        ErrorBody: {
          type: 'object',
          properties: {
            error: { type: 'string' },
            message: { type: 'string' },
          },
        },
      },
    },
  }
}
