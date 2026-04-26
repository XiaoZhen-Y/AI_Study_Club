const dataService = require('../../services/dataService')
const themeService = require('../../services/themeService')

Page({
  data: {
    themeClass: 'theme-retro',
    article: null
  },

  onLoad(options) {
    this.setData({ themeClass: themeService.getThemeClass() })
    dataService.getArticleByIdAsync(options.id).then((article) => {
      this.setData({ article })

      if (article) {
        wx.setNavigationBarTitle({ title: article.title })
      }
    })
  }
})
