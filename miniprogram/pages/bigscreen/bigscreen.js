const dataService = require('../../services/dataService')
const themeService = require('../../services/themeService')
const cloudService = require('../../services/cloudService')

Page({
  data: {
    themeClass: 'theme-retro',
    pollStats: [],
    updatedAtText: ''
  },

  refreshTimer: null,
  voteWatcher: null,

  onShow() {
    this.refreshStats()
    this.startVoteWatcher()
    // 大屏模式保留 3 秒刷新兜底：本地模拟靠它刷新，云端 watch 失败时也不至于卡住。
    this.refreshTimer = setInterval(() => {
      this.refreshStats()
    }, 3000)
  },

  onHide() {
    this.clearRefreshTimer()
    this.closeVoteWatcher()
  },

  onUnload() {
    this.clearRefreshTimer()
    this.closeVoteWatcher()
  },

  clearRefreshTimer() {
    if (this.refreshTimer) {
      clearInterval(this.refreshTimer)
      this.refreshTimer = null
    }
  },

  startVoteWatcher() {
    this.closeVoteWatcher()
    this.voteWatcher = cloudService.watchVotes(
      () => {
        this.refreshStats()
      },
      (error) => {
        console.warn('投票实时监听失败，继续使用定时刷新：', error)
      }
    )
  },

  closeVoteWatcher() {
    if (this.voteWatcher) {
      this.voteWatcher.close()
      this.voteWatcher = null
    }
  },

  refreshStats() {
    dataService.getAllVoteStatsAsync().then((pollStats) => {
      const now = new Date()
      const updatedAtText = `${now.getHours().toString().padStart(2, '0')}:${now.getMinutes().toString().padStart(2, '0')}:${now.getSeconds().toString().padStart(2, '0')}`

      this.setData({
        themeClass: themeService.getThemeClass(),
        pollStats,
        updatedAtText
      })
    })
  }
})
