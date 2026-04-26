const dataService = require('../../services/dataService')
const themeService = require('../../services/themeService')

Page({
  data: {
    themeClass: 'theme-retro',
    typeOptions: ['建议', '问题', '想学主题', '报名意向'],
    typeIndex: 0,
    form: {
      type: '建议',
      content: '',
      contact: ''
    },
    feedbacks: []
  },

  onShow() {
    this.refreshFeedbacks()
  },

  refreshFeedbacks() {
    this.setData({ themeClass: themeService.getThemeClass() })
    dataService.getFeedbacksAsync().then((feedbacks) => {
      this.setData({ feedbacks })
    })
  },

  onTypeChange(event) {
    const typeIndex = Number(event.detail.value)
    this.setData({
      typeIndex,
      'form.type': this.data.typeOptions[typeIndex]
    })
  },

  onContentInput(event) {
    this.setData({ 'form.content': event.detail.value })
  },

  onContactInput(event) {
    this.setData({ 'form.contact': event.detail.value })
  },

  submitFeedback() {
    const form = this.data.form
    if (!form.content.trim()) {
      wx.showToast({ title: '请填写反馈内容', icon: 'none' })
      return
    }

    dataService.submitFeedbackAsync(form).then(() => {
      this.setData({
        form: {
          type: this.data.typeOptions[this.data.typeIndex],
          content: '',
          contact: ''
        }
      })
      this.refreshFeedbacks()
      wx.showToast({ title: '已提交', icon: 'success' })
    })
  }
})
