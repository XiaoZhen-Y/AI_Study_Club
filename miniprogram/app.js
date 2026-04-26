// app.js 是小程序全局入口。
// V0 只保存最小的全局信息，业务数据全部放在 services 里，减少页面之间的耦合。
const themeService = require('./services/themeService')
const cloudService = require('./services/cloudService')

App({
  onLaunch() {
    // 初始化主题。后续如果接公司后台，也可以在这里读取远程配置。
    themeService.ensureTheme()
    // 初始化云开发。未填写 envId 时会自动保持本地模拟模式。
    cloudService.initCloud()
  },

  globalData: {
    appName: 'AI研习社',
    version: '0.2.0-cloud-ready'
  }
})
