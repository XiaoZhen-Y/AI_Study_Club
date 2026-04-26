const dataService = require('../../services/dataService')
const themeService = require('../../services/themeService')

Page({
  data: {
    themeClass: 'theme-retro',
    roleOptions: ['AI 初学者', '业务同学', '技术同学', '管理者', '讲师/组织者'],
    roleIndex: 0,
    form: {
      name: '',
      department: '',
      role: 'AI 初学者'
    },
    loginTip: 'V0 未接后端，微信登录凭证只做本地演示。'
  },

  onLoad() {
    dataService.getProfileAsync().then((profile) => {
      const roleIndex = profile ? this.data.roleOptions.indexOf(profile.role) : 0
      this.setData({
        themeClass: themeService.getThemeClass(),
        roleIndex: roleIndex >= 0 ? roleIndex : 0,
        form: profile || this.data.form
      })
    })
  },

  onNameInput(event) {
    this.setData({ 'form.name': event.detail.value })
  },

  onDepartmentInput(event) {
    this.setData({ 'form.department': event.detail.value })
  },

  onRoleChange(event) {
    const roleIndex = Number(event.detail.value)
    this.setData({
      roleIndex,
      'form.role': this.data.roleOptions[roleIndex]
    })
  },

  tryWxLogin() {
    // 这里先调用 wx.login 验证流程。正式版需要把 code 发送到云函数换取 openid。
    wx.login({
      success: () => {
        this.setData({ loginTip: '已获取微信临时登录凭证；V0 不上传服务器。' })
        wx.showToast({ title: '微信登录流程可用', icon: 'none' })
      },
      fail: () => {
        this.setData({ loginTip: '当前环境无法获取登录凭证，可继续使用本地资料演示。' })
        wx.showToast({ title: '已保留本地演示模式', icon: 'none' })
      }
    })
  },

  saveProfile() {
    const form = this.data.form
    if (!form.name.trim() || !form.department.trim()) {
      wx.showToast({ title: '请填写姓名和部门', icon: 'none' })
      return
    }

    dataService.saveProfileAsync(form).then(() => {
      wx.showToast({ title: '资料已保存', icon: 'success' })
    })
  }
})
