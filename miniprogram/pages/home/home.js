const dataService = require('../../services/dataService')
const themeService = require('../../services/themeService')

Page({
  data: {
    themeClass: 'theme-retro',
    articleCount: 0,
    pollCount: 0,
    totalVotes: 0,
    missionCards: [
      { title: '小科普', desc: '用短内容拆解 AI 概念、提示词和风险边界。', path: '/pages/articles/articles', code: 'LEARN', tone: 'cyan' },
      { title: '投票任务', desc: '收集下一场研习主题偏好，当前为本地模拟。', path: '/pages/polls/polls', code: 'VOTE', tone: 'orange' },
      { title: '投票大屏', desc: '适合现场投屏查看统计，正式版可接云端实时数据。', path: '/pages/bigscreen/bigscreen', code: 'SCREEN', tone: 'cream' }
    ]
  },

  onShow() {
    // 每次显示首页都重新计算统计，保证投票后回来能看到最新数值。
    this.refreshPageState()
  },

  refreshPageState() {
    Promise.all([
      dataService.getArticlesAsync(),
      dataService.getPollsAsync(),
      dataService.getAllVoteStatsAsync()
    ]).then(([articles, polls, stats]) => {
      const totalVotes = stats.reduce((sum, poll) => sum + poll.total, 0)

      this.setData({
        themeClass: themeService.getThemeClass(),
        articleCount: articles.length,
        pollCount: polls.length,
        totalVotes
      })
    })
  },

  goPage(event) {
    const path = event.currentTarget.dataset.path
    wx.navigateTo({ url: path })
  }
})
