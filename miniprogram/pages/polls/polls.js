const dataService = require('../../services/dataService')
const themeService = require('../../services/themeService')

Page({
  data: {
    themeClass: 'theme-retro',
    pollStats: []
  },

  onShow() {
    this.refreshPolls()
  },

  refreshPolls() {
    dataService.getAllVoteStatsAsync().then((pollStats) => {
      this.setData({
        themeClass: themeService.getThemeClass(),
        pollStats
      })
    })
  },

  vote(event) {
    const pollId = event.currentTarget.dataset.pollId
    const optionId = event.currentTarget.dataset.optionId
    dataService.submitVoteAsync(pollId, optionId).then((result) => {
      wx.showToast({ title: result.message, icon: result.ok ? 'success' : 'none' })
      this.refreshPolls()
    })
  },

  openBigscreen() {
    wx.navigateTo({ url: '/pages/bigscreen/bigscreen' })
  }
})
