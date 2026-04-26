const dataService = require('../../services/dataService')
const themeService = require('../../services/themeService')
const adminService = require('../../services/adminService')
const cloudService = require('../../services/cloudService')

Page({
  data: {
    themeClass: 'theme-retro',
    themeLabel: '复古未来',
    profile: null,
    avatarText: 'AI',
    isAdmin: false,
    adminStatusText: '本地管理员模拟未开启',
    cloudModeText: '本地模拟模式',
    isCloudMode: false
  },

  onShow() {
    this.refreshPageState()
  },

  refreshPageState() {
    Promise.all([
      dataService.getProfileAsync(),
      adminService.checkAdminAsync()
    ]).then(([profile, adminStatus]) => {
      this.setData({
        profile,
        // WXML 不适合直接做字符串截取，头像文字在 JS 中提前算好。
        avatarText: profile && profile.name ? profile.name.slice(0, 1) : 'AI',
        themeClass: themeService.getThemeClass(),
        themeLabel: themeService.getThemeLabel(),
        isAdmin: adminStatus.isAdmin,
        adminStatusText: adminService.getAdminStatusText(),
        cloudModeText: cloudService.getCloudModeText(),
        isCloudMode: cloudService.isCloudEnabled()
      })
    })
  },

  switchTheme() {
    themeService.toggleTheme()
    this.refreshPageState()
    wx.showToast({
      title: `已切换为${this.data.themeLabel}`,
      icon: 'none'
    })
  },

  toggleAdmin() {
    adminService.toggleAdmin()
    this.refreshPageState()
    wx.showToast({
      title: this.data.isAdmin ? '管理员入口已开启' : '管理员入口已关闭',
      icon: 'none'
    })
  },

  goPage(event) {
    wx.navigateTo({ url: event.currentTarget.dataset.path })
  }
})
