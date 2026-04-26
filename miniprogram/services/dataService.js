// dataService 是 V0 的唯一数据入口。
// 页面不要直接读写 wx storage，后续替换云开发时可以尽量少改页面代码。
const mockData = require('../data/mock')
const cloudService = require('./cloudService')

const PROFILE_KEY = 'ai_study_profile'
const VOTES_KEY = 'ai_study_votes'
const FEEDBACKS_KEY = 'ai_study_feedbacks'

function safeGetStorage(key, fallback) {
  try {
    const value = wx.getStorageSync(key)
    return value || fallback
  } catch (error) {
    console.warn('读取本地缓存失败：', key, error)
    return fallback
  }
}

function safeSetStorage(key, value) {
  try {
    wx.setStorageSync(key, value)
    return true
  } catch (error) {
    console.warn('写入本地缓存失败：', key, error)
    return false
  }
}

function getProfile() {
  return safeGetStorage(PROFILE_KEY, null)
}

function getProfileAsync() {
  if (!cloudService.isCloudEnabled()) {
    return Promise.resolve(getProfile())
  }
  return cloudService.callApi('getProfile')
    .then((profile) => profile || getProfile())
    .catch((error) => {
      console.warn('云端读取资料失败，回退本地：', error)
      return getProfile()
    })
}

function saveProfile(profile) {
  const normalizedProfile = {
    name: profile.name || '',
    department: profile.department || '',
    role: profile.role || '',
    createdAt: profile.createdAt || new Date().toISOString(),
    updatedAt: new Date().toISOString()
  }
  safeSetStorage(PROFILE_KEY, normalizedProfile)
  return normalizedProfile
}

function saveProfileAsync(profile) {
  const localProfile = saveProfile(profile)
  if (!cloudService.isCloudEnabled()) {
    return Promise.resolve(localProfile)
  }
  return cloudService.callApi('saveProfile', localProfile)
    .then((cloudProfile) => cloudProfile || localProfile)
    .catch((error) => {
      console.warn('云端保存资料失败，已保留本地资料：', error)
      return localProfile
    })
}

function getArticles() {
  return mockData.articles
}

function getArticlesAsync() {
  if (!cloudService.isCloudEnabled()) {
    return Promise.resolve(getArticles())
  }
  return cloudService.callApi('getArticles')
    .then((articles) => articles && articles.length ? articles : getArticles())
    .catch((error) => {
      console.warn('云端读取文章失败，回退本地：', error)
      return getArticles()
    })
}

function getArticleById(articleId) {
  return mockData.articles.find((article) => article.id === articleId) || null
}

function getArticleByIdAsync(articleId) {
  return getArticlesAsync()
    .then((articles) => articles.find((article) => article.id === articleId) || getArticleById(articleId))
}

function getVotesMap() {
  return safeGetStorage(VOTES_KEY, {})
}

function getPolls() {
  const votesMap = getVotesMap()
  return mockData.polls.map((poll) => ({
    ...poll,
    selectedOptionId: votesMap[poll.id] || ''
  }))
}

function getPollsAsync() {
  if (!cloudService.isCloudEnabled()) {
    return Promise.resolve(getPolls())
  }
  return cloudService.callApi('getPolls')
    .then((polls) => polls && polls.length ? polls : getPolls())
    .catch((error) => {
      console.warn('云端读取投票失败，回退本地：', error)
      return getPolls()
    })
}

function submitVote(pollId, optionId) {
  const poll = mockData.polls.find((item) => item.id === pollId)
  if (!poll) {
    return { ok: false, message: '投票不存在' }
  }

  const optionExists = poll.options.some((option) => option.id === optionId)
  if (!optionExists) {
    return { ok: false, message: '投票选项不存在' }
  }

  const votesMap = getVotesMap()
  votesMap[pollId] = optionId
  safeSetStorage(VOTES_KEY, votesMap)
  return { ok: true, message: '投票已记录' }
}

function submitVoteAsync(pollId, optionId) {
  if (!cloudService.isCloudEnabled()) {
    return Promise.resolve(submitVote(pollId, optionId))
  }
  return cloudService.callApi('submitVote', { pollId, optionId })
    .then(() => ({ ok: true, message: '投票已提交到云端' }))
    .catch((error) => {
      console.warn('云端投票失败，回退本地：', error)
      return submitVote(pollId, optionId)
    })
}

function getVoteStats(pollId) {
  const poll = mockData.polls.find((item) => item.id === pollId)
  if (!poll) {
    return null
  }

  const votesMap = getVotesMap()
  const selectedOptionId = votesMap[pollId] || ''
  const options = poll.options.map((option) => ({
    ...option,
    count: option.baseCount + (selectedOptionId === option.id ? 1 : 0)
  }))
  const total = options.reduce((sum, option) => sum + option.count, 0)

  return {
    id: poll.id,
    title: poll.title,
    description: poll.description,
    selectedOptionId,
    total,
    options: options.map((option) => ({
      ...option,
      percent: total === 0 ? 0 : Math.round((option.count / total) * 100)
    }))
  }
}

function getVoteStatsAsync(pollId) {
  if (!cloudService.isCloudEnabled()) {
    return Promise.resolve(getVoteStats(pollId))
  }
  return cloudService.callApi('getVoteStats', { pollId })
    .then((stats) => stats || getVoteStats(pollId))
    .catch((error) => {
      console.warn('云端读取投票统计失败，回退本地：', error)
      return getVoteStats(pollId)
    })
}

function getAllVoteStatsAsync() {
  if (!cloudService.isCloudEnabled()) {
    return Promise.resolve(getPolls().map((poll) => getVoteStats(poll.id)).filter(Boolean))
  }
  return cloudService.callApi('getAllVoteStats')
    .then((stats) => stats && stats.length ? stats : getPolls().map((poll) => getVoteStats(poll.id)).filter(Boolean))
    .catch((error) => {
      console.warn('云端读取全部投票统计失败，回退本地：', error)
      return getPolls().map((poll) => getVoteStats(poll.id)).filter(Boolean)
    })
}

function submitFeedback(payload) {
  const feedbacks = safeGetStorage(FEEDBACKS_KEY, [])
  const feedback = {
    id: `feedback-${Date.now()}`,
    type: payload.type || '建议',
    content: payload.content || '',
    contact: payload.contact || '',
    createdAt: new Date().toISOString()
  }
  feedbacks.unshift(feedback)
  safeSetStorage(FEEDBACKS_KEY, feedbacks.slice(0, 20))
  return feedback
}

function submitFeedbackAsync(payload) {
  const localFeedback = submitFeedback(payload)
  if (!cloudService.isCloudEnabled()) {
    return Promise.resolve(localFeedback)
  }
  return cloudService.callApi('submitFeedback', localFeedback)
    .then((cloudFeedback) => cloudFeedback || localFeedback)
    .catch((error) => {
      console.warn('云端提交反馈失败，已保留本地反馈：', error)
      return localFeedback
    })
}

function getFeedbacks() {
  return safeGetStorage(FEEDBACKS_KEY, [])
}

function getFeedbacksAsync() {
  if (!cloudService.isCloudEnabled()) {
    return Promise.resolve(getFeedbacks())
  }
  return cloudService.callApi('getFeedbacks')
    .then((feedbacks) => feedbacks || getFeedbacks())
    .catch((error) => {
      console.warn('云端读取反馈失败，回退本地：', error)
      return getFeedbacks()
    })
}

module.exports = {
  getProfile,
  getProfileAsync,
  saveProfile,
  saveProfileAsync,
  getArticles,
  getArticlesAsync,
  getArticleById,
  getArticleByIdAsync,
  getPolls,
  getPollsAsync,
  submitVote,
  submitVoteAsync,
  getVoteStats,
  getVoteStatsAsync,
  getAllVoteStatsAsync,
  submitFeedback,
  submitFeedbackAsync,
  getFeedbacksAsync,
  getFeedbacks
}
