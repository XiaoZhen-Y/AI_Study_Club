const dataService = require('../../services/dataService')
const themeService = require('../../services/themeService')
const adminService = require('../../services/adminService')

Page({
  data: {
    themeClass: 'theme-retro',
    isAdmin: false,
    openid: '',
    pollCount: 0,
    feedbackCount: 0,
    cloudSteps: [
      '开通小程序云开发环境',
      '创建 polls、votes、feedbacks、adminUsers 集合',
      '用云函数校验管理员并写入问卷',
      '大屏页使用数据库 watch() 监听结果'
    ]
  },

  onShow() {
    Promise.all([
      dataService.getPollsAsync(),
      dataService.getFeedbacksAsync(),
      adminService.checkAdminAsync(),
      adminService.getOpenIdAsync()
    ]).then(([polls, feedbacks, adminStatus, openid]) => {
      this.setData({
        themeClass: themeService.getThemeClass(),
        isAdmin: adminStatus.isAdmin,
        openid,
        pollCount: polls.length,
        feedbackCount: feedbacks.length
      })
    })
  },

  goPage(event) {
    wx.navigateTo({ url: event.currentTarget.dataset.path })
  }
})
