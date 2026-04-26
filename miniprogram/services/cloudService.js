// cloudService 只负责“是否启用云开发”和“如何调用云函数”。
// 业务页面不要直接 wx.cloud.callFunction，方便后续统一处理错误、日志和回退。
const cloudConfig = require('../config/cloudConfig')

function isCloudEnabled() {
  return Boolean(cloudConfig.enableCloud && cloudConfig.envId && wx.cloud)
}

function getCloudModeText() {
  return isCloudEnabled() ? '云开发已启用' : '本地模拟模式'
}

function initCloud() {
  if (!isCloudEnabled()) {
    return false
  }

  wx.cloud.init({
    env: cloudConfig.envId,
    traceUser: true
  })
  return true
}

function callApi(action, payload) {
  if (!isCloudEnabled()) {
    return Promise.reject(new Error('云开发未启用'))
  }

  return wx.cloud.callFunction({
    name: 'api',
    data: {
      action,
      payload: payload || {}
    }
  }).then((res) => {
    const result = res.result || {}
    if (!result.ok) {
      throw new Error(result.message || '云函数调用失败')
    }
    return result.data
  })
}

function watchVotes(onChange, onError) {
  if (!isCloudEnabled()) {
    return null
  }

  // 大屏实时刷新使用 votes 集合变化作为触发信号。
  // 如果数据库权限暂未允许小程序端读取 votes，watch 会进入 onError，页面会继续用定时刷新兜底。
  return wx.cloud.database().collection('votes').watch({
    onChange,
    onError
  })
}

module.exports = {
  isCloudEnabled,
  getCloudModeText,
  initCloud,
  callApi,
  watchVotes
}
