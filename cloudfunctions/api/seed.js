// 云数据库为空时使用的首批内容。
// 正式运营后建议把这些内容写入 articles / polls 集合，再由管理员后台维护。
const articles = [
  {
    id: 'ai-basic-001',
    title: '什么是生成式 AI？',
    summary: '用更轻松的方式理解模型、提示词和内容生成。',
    body: [
      '生成式 AI 可以根据输入生成文本、图片、代码、音频等内容。',
      '在企业内部学习场景里，我们更关注它能不能帮助同事更快整理资料、写初稿、做分析和辅助决策。',
      '第一版研习社建议先从“能解决什么问题”和“不能直接相信什么输出”两条线开始科普。'
    ],
    tags: ['入门', '概念'],
    publishedAt: '2026-04-26'
  },
  {
    id: 'prompt-001',
    title: '提示词不是咒语，是任务说明',
    summary: '好的提示词要说清目标、背景、约束和输出格式。',
    body: [
      '提示词的核心不是堆关键词，而是把任务讲清楚。',
      '如果任务复杂，可以先让 AI 复述理解，再逐步补充材料。',
      '内部培训可以把常见场景沉淀为模板，例如周报润色、会议纪要、竞品分析、代码解释。'
    ],
    tags: ['提示词', '实践'],
    publishedAt: '2026-04-26'
  },
  {
    id: 'risk-001',
    title: '使用 AI 时要注意哪些风险？',
    summary: '别上传敏感信息，重要结论要复核，版权和合规要留意。',
    body: [
      'AI 输出可能出现事实错误，涉及重要内容时一定要由负责人复核。',
      '不要把客户隐私、公司密钥、未公开经营数据直接输入外部 AI 工具。',
      '如果要在公司内推广 AI 使用，建议同步建立简单的使用边界和审核流程。'
    ],
    tags: ['安全', '合规'],
    publishedAt: '2026-04-26'
  }
]

const polls = [
  {
    id: 'topic-202604',
    title: '下一场 AI 研习社你最想听什么？',
    description: '云端版本会记录每个微信用户的选择。',
    status: 'open',
    options: [
      { id: 'prompt', text: '提示词实战', baseCount: 18 },
      { id: 'office', text: '办公提效案例', baseCount: 13 },
      { id: 'risk', text: 'AI 合规与风险', baseCount: 8 },
      { id: 'agent', text: '智能体入门', baseCount: 11 }
    ]
  },
  {
    id: 'format-202604',
    title: '你偏好的学习形式是？',
    description: '帮助后续规划小科普、直播或工作坊。',
    status: 'open',
    options: [
      { id: 'short', text: '10 分钟小科普', baseCount: 22 },
      { id: 'workshop', text: '动手工作坊', baseCount: 16 },
      { id: 'case', text: '业务案例拆解', baseCount: 19 }
    ]
  }
]

module.exports = {
  articles,
  polls
}
