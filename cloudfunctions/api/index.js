const cloud = require('wx-server-sdk')
const seed = require('./seed')

cloud.init({
  env: cloud.DYNAMIC_CURRENT_ENV
})

const db = cloud.database()
const _ = db.command

function success(data) {
  return { ok: true, data }
}

function failure(message) {
  return { ok: false, message }
}

function now() {
  return db.serverDate()
}

function normalizeDocId(doc) {
  return {
    ...doc,
    id: doc.id || doc._id
  }
}

async function getOpenId() {
  return cloud.getWXContext().OPENID
}

async function checkAdmin() {
  const openid = await getOpenId()
  const result = await db.collection('adminUsers').where({ openid, enabled: _.neq(false) }).limit(1).get()
  return {
    isAdmin: result.data.length > 0,
    openid,
    mode: 'cloud'
  }
}

async function requireAdmin() {
  const adminStatus = await checkAdmin()
  if (!adminStatus.isAdmin) {
    throw new Error('没有管理员权限')
  }
  return adminStatus
}

async function getArticles() {
  const result = await db.collection('articles').orderBy('publishedAt', 'desc').limit(50).get()
  return result.data.length ? result.data.map(normalizeDocId) : seed.articles
}

async function getProfile() {
  const openid = await getOpenId()
  const result = await db.collection('profiles').where({ openid }).limit(1).get()
  return result.data[0] || null
}

async function saveProfile(profile) {
  const openid = await getOpenId()
  const normalizedProfile = {
    name: profile.name || '',
    department: profile.department || '',
    role: profile.role || '',
    openid,
    updatedAt: now()
  }

  const result = await db.collection('profiles').where({ openid }).limit(1).get()
  if (result.data.length) {
    await db.collection('profiles').doc(result.data[0]._id).update({ data: normalizedProfile })
    return { ...result.data[0], ...normalizedProfile }
  }

  const addResult = await db.collection('profiles').add({
    data: {
      ...normalizedProfile,
      createdAt: now()
    }
  })
  return { ...normalizedProfile, _id: addResult._id }
}

async function getPolls() {
  const openid = await getOpenId()
  const pollResult = await db.collection('polls').where({ status: _.neq('closed') }).limit(100).get()
  const polls = pollResult.data.length ? pollResult.data.map(normalizeDocId) : seed.polls
  const voteResult = await db.collection('votes').where({ openid }).limit(100).get()
  const votesMap = voteResult.data.reduce((map, vote) => {
    map[vote.pollId] = vote.optionId
    return map
  }, {})

  return polls.map((poll) => ({
    ...poll,
    selectedOptionId: votesMap[poll.id] || ''
  }))
}

async function submitVote(payload) {
  const openid = await getOpenId()
  const pollId = payload.pollId
  const optionId = payload.optionId
  const polls = await getPolls()
  const poll = polls.find((item) => item.id === pollId)

  if (!poll) {
    throw new Error('投票不存在')
  }
  if (!poll.options.some((option) => option.id === optionId)) {
    throw new Error('投票选项不存在')
  }

  const existed = await db.collection('votes').where({ openid, pollId }).limit(1).get()
  const voteData = {
    openid,
    pollId,
    optionId,
    updatedAt: now()
  }

  if (existed.data.length) {
    await db.collection('votes').doc(existed.data[0]._id).update({ data: voteData })
    return { pollId, optionId }
  }

  await db.collection('votes').add({
    data: {
      ...voteData,
      createdAt: now()
    }
  })
  return { pollId, optionId }
}

async function getVoteStatsByPoll(poll) {
  const voteResult = await db.collection('votes').where({ pollId: poll.id }).limit(1000).get()
  const voteCounts = voteResult.data.reduce((map, vote) => {
    map[vote.optionId] = (map[vote.optionId] || 0) + 1
    return map
  }, {})
  const options = poll.options.map((option) => ({
    ...option,
    count: (option.baseCount || 0) + (voteCounts[option.id] || 0)
  }))
  const total = options.reduce((sum, option) => sum + option.count, 0)

  return {
    id: poll.id,
    title: poll.title,
    description: poll.description,
    selectedOptionId: poll.selectedOptionId || '',
    total,
    options: options.map((option) => ({
      ...option,
      percent: total === 0 ? 0 : Math.round((option.count / total) * 100)
    }))
  }
}

async function getAllVoteStats() {
  const polls = await getPolls()
  const stats = []
  for (const poll of polls) {
    stats.push(await getVoteStatsByPoll(poll))
  }
  return stats
}

async function getVoteStats(payload) {
  const stats = await getAllVoteStats()
  return stats.find((poll) => poll.id === payload.pollId) || null
}

async function submitFeedback(feedback) {
  const openid = await getOpenId()
  const data = {
    type: feedback.type || '建议',
    content: feedback.content || '',
    contact: feedback.contact || '',
    openid,
    createdAt: now()
  }
  const result = await db.collection('feedbacks').add({ data })
  return { ...data, _id: result._id }
}

async function getFeedbacks() {
  const adminStatus = await checkAdmin()
  const openid = adminStatus.openid
  const query = adminStatus.isAdmin ? {} : { openid }
  const result = await db.collection('feedbacks').where(query).orderBy('createdAt', 'desc').limit(50).get()
  return result.data
}

async function savePoll(payload) {
  await requireAdmin()
  const poll = payload.poll || {}
  if (!poll.title || !poll.options || poll.options.length < 2) {
    throw new Error('问卷标题和至少两个选项必填')
  }

  const data = {
    title: poll.title,
    description: poll.description || '',
    status: poll.status || 'open',
    options: poll.options,
    updatedAt: now()
  }

  if (poll.id) {
    const existed = await db.collection('polls').where({ id: poll.id }).limit(1).get()
    if (existed.data.length) {
      await db.collection('polls').doc(existed.data[0]._id).update({ data })
      return { ...existed.data[0], ...data }
    }
  }

  const id = poll.id || `poll-${Date.now()}`
  const result = await db.collection('polls').add({
    data: {
      ...data,
      id,
      createdAt: now()
    }
  })
  return { ...data, id, _id: result._id }
}

exports.main = async (event) => {
  const action = event.action
  const payload = event.payload || {}

  try {
    if (action === 'getOpenId') return success({ openid: await getOpenId() })
    if (action === 'checkAdmin') return success(await checkAdmin())
    if (action === 'getProfile') return success(await getProfile())
    if (action === 'saveProfile') return success(await saveProfile(payload))
    if (action === 'getArticles') return success(await getArticles())
    if (action === 'getPolls') return success(await getPolls())
    if (action === 'submitVote') return success(await submitVote(payload))
    if (action === 'getVoteStats') return success(await getVoteStats(payload))
    if (action === 'getAllVoteStats') return success(await getAllVoteStats())
    if (action === 'submitFeedback') return success(await submitFeedback(payload))
    if (action === 'getFeedbacks') return success(await getFeedbacks())
    if (action === 'savePoll') return success(await savePoll(payload))
    return failure(`未知 action：${action}`)
  } catch (error) {
    console.error(error)
    return failure(error.message || '云函数执行失败')
  }
}
