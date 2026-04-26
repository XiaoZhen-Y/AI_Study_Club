// 通用内容面板：只负责展示标题、说明和插槽内容，不包含业务逻辑。
Component({
  options: {
    // 允许页面主题类影响组件内部样式，否则现代主题下组件会仍然保持深色。
    styleIsolation: 'apply-shared'
  },

  properties: {
    title: {
      type: String,
      value: ''
    },
    note: {
      type: String,
      value: ''
    },
    tone: {
      type: String,
      value: ''
    }
  }
})
