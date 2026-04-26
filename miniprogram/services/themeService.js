// 主题服务：页面只关心“当前主题是什么”，不直接操作 storage key。
// 这样后续如果主题来自后台配置，只需要改这里。
const THEME_KEY = 'ai_study_theme'
const DEFAULT_THEME = 'retro'

function ensureTheme() {
  const currentTheme = wx.getStorageSync(THEME_KEY)
  if (!currentTheme) {
    wx.setStorageSync(THEME_KEY, DEFAULT_THEME)
    return DEFAULT_THEME
  }
  return currentTheme
}

function getTheme() {
  return ensureTheme()
}

function getThemeClass() {
  return getTheme() === 'modern' ? 'theme-modern' : 'theme-retro'
}

function getThemeLabel() {
  return getTheme() === 'modern' ? '现代清爽' : '复古未来'
}

function toggleTheme() {
  const nextTheme = getTheme() === 'modern' ? 'retro' : 'modern'
  wx.setStorageSync(THEME_KEY, nextTheme)
  return nextTheme
}

module.exports = {
  ensureTheme,
  getTheme,
  getThemeClass,
  getThemeLabel,
  toggleTheme
}
