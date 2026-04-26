const dataService = require('../../services/dataService')
const themeService = require('../../services/themeService')

Page({
  data: {
    themeClass: 'theme-retro',
    articles: []
  },

  onLoad() {
    this.setData({
      themeClass: themeService.getThemeClass()
    })
    dataService.getArticlesAsync().then((articles) => {
      this.setData({ articles })
    })
  },

  openArticle(event) {
    const id = event.currentTarget.dataset.id
    wx.navigateTo({ url: `/pages/article-detail/article-detail?id=${id}` })
  }
})
