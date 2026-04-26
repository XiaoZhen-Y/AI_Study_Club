// adminService 是 V0 的本地管理员模拟服务。
// 正式版不要依赖这里做权限判断，应该改为云函数 checkAdmin + 云数据库 adminUsers。
const cloudService = require('./cloudService')

const ADMIN_KEY = 'ai_study_local_admin_enabled'

function isAdminEnabled() {
  return Boolean(wx.getStorageSync(ADMIN_KEY))
}

function setAdminEnabled(enabled) {
  wx.setStorageSync(ADMIN_KEY, Boolean(enabled))
  return isAdminEnabled()
}

function toggleAdmin() {
  return setAdminEnabled(!isAdminEnabled())
}

function getAdminStatusText() {
  if (cloudService.isCloudEnabled()) {
    return '云开发管理员校验已启用'
  }
  return isAdminEnabled() ? '本地管理员模拟已开启' : '本地管理员模拟未开启'
}

function checkAdminAsync() {
  if (!cloudService.isCloudEnabled()) {
    return Promise.resolve({
      isAdmin: isAdminEnabled(),
      openid: '',
      mode: 'local'
    })
  }
  return cloudService.callApi('checkAdmin')
    .catch((error) => {
      console.warn('云端管理员校验失败，回退本地模拟：', error)
      return {
        isAdmin: isAdminEnabled(),
        openid: '',
        mode: 'local-fallback'
      }
    })
}

function getOpenIdAsync() {
  if (!cloudService.isCloudEnabled()) {
    return Promise.resolve('')
  }
  return cloudService.callApi('getOpenId')
    .then((data) => data.openid || '')
    .catch((error) => {
      console.warn('获取 openid 失败：', error)
      return ''
    })
}

module.exports = {
  isAdminEnabled,
  setAdminEnabled,
  toggleAdmin,
  getAdminStatusText,
  checkAdminAsync,
  getOpenIdAsync
}
