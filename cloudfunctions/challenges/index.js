// 云函数入口文件
const cloud = require('wx-server-sdk')

cloud.init({ env: cloud.DYNAMIC_CURRENT_ENV })
const db = cloud.database()

exports.main = async (event, context) => {
  const wxContext = cloud.getWXContext()
  console.log('云函数被调用:', event.action, '用户:', wxContext.OPENID)
  console.log('完整事件数据:', JSON.stringify(event, null, 2))
  console.log('event.action类型:', typeof event.action)
  console.log('event.action值:', JSON.stringify(event.action))

  try {
    switch (event.action) {
      case 'create':
        return await createChallenge(event.data, wxContext.OPENID)
      case 'get':
        return await getChallenge(event.data.challengeId, wxContext.OPENID)
      case 'join':
        return await joinChallenge(event.data.challengeId, event.data.inviterId, wxContext.OPENID)
      case 'list':
        return await listChallenges(event.data, wxContext.OPENID)
      case 'search':
        return await searchChallenges(event.data, wxContext.OPENID)
      case 'getPopular':
        return await getPopularChallenges(event.data)
      case 'getUserChallenges':
        return await getUserChallenges(event.data, wxContext.OPENID)
      case 'complete':
        return await completeChallenge(event.data.challengeId, event.data.completedBy, wxContext.OPENID)
      case 'submitTargetVerification':
        console.log('处理submitTargetVerification请求:', event.data)
        return await submitTargetVerification(event.data, wxContext.OPENID)
      case 'getTargetVerifications':
        return await getTargetVerifications(event.data.challengeId, wxContext.OPENID)
      case 'confirmTargetIdentity':
        return await confirmTargetIdentity(event.data, wxContext.OPENID)
      default:
        console.error('未知操作:', event.action)
        return { success: false, error: `未知操作: ${event.action}` }
    }
  } catch (error) {
    console.error('云函数错误:', error)
    return { success: false, error: error.message }
  }
}

// 创建挑战
async function createChallenge(data, openid) {
  console.log('创建挑战:', data)
  
  const challengeId = 'challenge_' + Date.now()
  const now = Date.now()
  
  const challenge = {
    challengeId,
    target: data.target,
    description: data.description || '',
    tags: data.tags || [],
    difficulty: data.difficulty || { level: 'normal', text: '普通', stars: 3 },
    creator: openid,
    creatorInfo: {
      nickName: data.creatorName || '匿名用户',
      avatarUrl: data.creatorAvatar || ''
    },
    status: 'ongoing',
    steps: 0,
    createTime: now,
    updateTime: now,
    participants: [{
      userId: openid,
      nickName: data.creatorName || '匿名用户',
      avatarUrl: data.creatorAvatar || '',
      joinTime: now,
      isCreator: true
    }],
    shareCount: 0,
    viewCount: 0
  }
  
  const result = await db.collection('challenges').add({ data: challenge })
  console.log('挑战创建成功:', result._id)
  
  return {
    success: true,
    data: { ...challenge, _id: result._id }
  }
}

// 获取挑战详情
async function getChallenge(challengeId, openid) {
  console.log('获取挑战:', challengeId)
  
  const result = await db.collection('challenges')
    .where({ challengeId })
    .get()
  
  if (result.data.length === 0) {
    return { success: false, error: '挑战不存在' }
  }
  
  const challenge = result.data[0]
  
  // 增加查看次数
  await db.collection('challenges').doc(challenge._id).update({
    data: { viewCount: db.command.inc(1) }
  })
  
  // 检查是否已参与
  const hasJoined = challenge.participants.some(p => p.userId === openid)
  
  return {
    success: true,
    data: { ...challenge, hasJoined }
  }
}

// 参与挑战
async function joinChallenge(challengeId, inviterId, openid) {
  console.log('参与挑战:', challengeId, '邀请人:', inviterId)
  
  const challengeResult = await db.collection('challenges')
    .where({ challengeId })
    .get()
  
  if (challengeResult.data.length === 0) {
    return { success: false, error: '挑战不存在' }
  }
  
  const challenge = challengeResult.data[0]
  
  // 检查是否已参与
  if (challenge.participants.some(p => p.userId === openid)) {
    return { success: false, error: '已经参与过了' }
  }
  
  // 检查步数限制
  if (challenge.participants.length >= 6) {
    return { success: false, error: '参与人数已满' }
  }
  
  const now = Date.now()
  
  // 获取参与者的用户信息
  console.log('查询用户信息，openid:', openid)
  
  const userResult = await db.collection('users').where({
    _openid: openid
  }).get()
  
  console.log('用户查询结果:', userResult.data.length, '条记录')
  
  let userInfo = {
    nickName: '匿名用户',
    avatarUrl: ''
  }
  
  if (userResult.data.length > 0) {
    const user = userResult.data[0]
    console.log('找到用户记录:', user)
    userInfo.nickName = user.nickName || '匿名用户'
    userInfo.avatarUrl = user.avatarUrl || ''
    console.log('用户信息设置为:', userInfo)
  } else {
    console.log('未找到用户记录，使用默认信息:', userInfo)
  }
  
  // 添加参与者
  await db.collection('challenges').doc(challenge._id).update({
    data: {
      participants: db.command.push({
        userId: openid,
        nickName: userInfo.nickName,
        avatarUrl: userInfo.avatarUrl,
        joinTime: now,
        isCreator: false
      }),
      steps: db.command.inc(1),
      updateTime: now
    }
  })
  
  return { success: true, message: '参与成功' }
}

// 获取挑战列表
async function listChallenges(data, openid) {
  console.log('获取挑战列表', data)
  
  const { 
    page = 1, 
    limit = 20, 
    status, 
    creator,
    orderBy = 'createTime',
    order = 'desc'
  } = data || {}
  
  let query = db.collection('challenges')
  
  // 状态筛选
  if (status) {
    query = query.where({ status })
  }
  
  // 创建者筛选
  if (creator === 'me') {
    query = query.where({ creator: openid })
  } else if (creator) {
    query = query.where({ creator })
  }
  
  const result = await query
    .orderBy(orderBy, order)
    .skip((page - 1) * limit)
    .limit(limit)
    .get()
  
  return {
    success: true,
    data: result.data,
    pagination: {
      page,
      limit,
      total: result.data.length
    }
  }
}

// 搜索挑战
async function searchChallenges(data, openid) {
  console.log('搜索挑战:', data)
  
  const { keyword, tags, difficulty, limit = 20 } = data
  
  let query = db.collection('challenges')
  
  // 关键词搜索（目标或描述）
  if (keyword) {
    query = query.where(db.command.or([
      { target: db.command.regex({ regexp: keyword, options: 'i' }) },
      { description: db.command.regex({ regexp: keyword, options: 'i' }) }
    ]))
  }
  
  // 标签筛选
  if (tags && tags.length > 0) {
    query = query.where({
      tags: db.command.in(tags)
    })
  }
  
  // 难度筛选
  if (difficulty) {
    query = query.where({
      'difficulty.level': difficulty
    })
  }
  
  const result = await query
    .orderBy('createTime', 'desc')
    .limit(limit)
    .get()
  
  return {
    success: true,
    data: result.data
  }
}

// 获取热门挑战
async function getPopularChallenges(data) {
  console.log('获取热门挑战')
  
  const { limit = 10 } = data || {}
  
  const result = await db.collection('challenges')
    .where({ status: 'ongoing' })
    .orderBy('viewCount', 'desc')
    .limit(limit)
    .get()
  
  return {
    success: true,
    data: result.data
  }
}

// 获取用户相关挑战
async function getUserChallenges(data, openid) {
  console.log('获取用户挑战:', data)
  
  const { type = 'created', limit = 20 } = data
  
  let result
  
  if (type === 'created') {
    // 用户创建的挑战
    result = await db.collection('challenges')
      .where({ creator: openid })
      .orderBy('createTime', 'desc')
      .limit(limit)
      .get()
  } else if (type === 'joined') {
    // 用户参与的挑战
    result = await db.collection('challenges')
      .where({
        'participants.userId': openid
      })
      .orderBy('createTime', 'desc')
      .limit(limit)
      .get()
  } else {
    return { success: false, error: '无效的类型参数' }
  }
  
  return {
    success: true,
    data: result.data
  }
}

// 完成挑战
async function completeChallenge(challengeId, completedBy, openid) {
  console.log('完成挑战:', challengeId, '完成者:', completedBy)
  
  const challengeResult = await db.collection('challenges')
    .where({ challengeId })
    .get()
  
  if (challengeResult.data.length === 0) {
    return { success: false, error: '挑战不存在' }
  }
  
  const challenge = challengeResult.data[0]
  const now = Date.now()
  
  // 更新挑战状态
  await db.collection('challenges').doc(challenge._id).update({
    data: {
      status: 'completed',
      completedBy: completedBy || openid,
      completedTime: now,
      updateTime: now
    }
  })
  
  // 更新创建者统计（通过users云函数）
  try {
    await cloud.callFunction({
      name: 'users',
      data: {
        action: 'updateStats',
        data: {
          completedChallenges: db.command.inc(1),
          connectionValue: db.command.inc(challenge.steps || 1)
        }
      }
    })
  } catch (error) {
    console.error('更新用户统计失败:', error)
  }
  
  return { success: true, message: '挑战完成' }
}

/**
 * 提交目标身份验证
 */
async function submitTargetVerification(data, openid) {
  console.log('提交目标身份验证:', data)
  
  const { challengeId, verificationInfo, contactInfo } = data
  
  // 验证挑战是否存在
  const challengeResult = await db.collection('challenges')
    .where({ challengeId })
    .get()
  
  if (challengeResult.data.length === 0) {
    return { success: false, error: '挑战不存在' }
  }
  
  const challenge = challengeResult.data[0]
  
  // 检查是否已经提交过验证
  const existingVerification = await db.collection('target_verifications')
    .where({ challengeId, userId: openid })
    .get()
  
  if (existingVerification.data.length > 0) {
    return { success: false, error: '你已经提交过身份验证了' }
  }
  
  // 获取用户信息
  const userResult = await db.collection('users')
    .where({ _openid: openid })
    .get()
  
  let userInfo = {
    nickName: '匿名用户',
    avatarUrl: ''
  }
  
  if (userResult.data.length > 0) {
    const user = userResult.data[0]
    userInfo.nickName = user.nickName || '匿名用户'
    userInfo.avatarUrl = user.avatarUrl || ''
  }
  
  const now = Date.now()
  const verification = {
    challengeId,
    userId: openid,
    userInfo,
    verificationInfo,
    contactInfo,
    status: 'pending', // pending, confirmed, rejected
    submitTime: now,
    responseTime: null,
    metadata: {
      challengeTitle: challenge.target,
      challengeCreator: challenge.creator
    }
  }
  
  const result = await db.collection('target_verifications').add({
    data: verification
  })
  
  // 通知挑战创建者
  try {
    await cloud.callFunction({
      name: 'notifications',
      data: {
        action: 'createNotification',
        data: {
          userId: challenge.creator,
          type: 'target_verification_submitted',
          title: '收到目标身份验证',
          content: `${userInfo.nickName}声称是"${challenge.target}"，请查看验证信息`,
          data: {
            challengeId,
            verificationId: result._id,
            targetName: challenge.target,
            verifierName: userInfo.nickName
          }
        }
      }
    })
  } catch (error) {
    console.error('发送通知失败:', error)
  }
  
  return {
    success: true,
    data: { ...verification, _id: result._id }
  }
}

/**
 * 获取目标验证列表（仅挑战创建者可查看）
 */
async function getTargetVerifications(challengeId, openid) {
  console.log('获取目标验证列表:', challengeId)
  
  // 验证用户是否是挑战创建者
  const challengeResult = await db.collection('challenges')
    .where({ challengeId, creator: openid })
    .get()
  
  if (challengeResult.data.length === 0) {
    return { success: false, error: '无权限查看或挑战不存在' }
  }
  
  const result = await db.collection('target_verifications')
    .where({ challengeId })
    .orderBy('submitTime', 'desc')
    .get()
  
  return {
    success: true,
    data: result.data
  }
}

/**
 * 确认目标身份（仅挑战创建者可操作）
 */
async function confirmTargetIdentity(data, openid) {
  console.log('确认目标身份:', data)
  
  const { verificationId, action, feedback = '' } = data // action: 'confirm' | 'reject'
  
  // 获取验证记录
  const verificationResult = await db.collection('target_verifications')
    .where({ _id: verificationId })
    .get()
  
  if (verificationResult.data.length === 0) {
    return { success: false, error: '验证记录不存在' }
  }
  
  const verification = verificationResult.data[0]
  
  // 验证用户是否是挑战创建者
  const challengeResult = await db.collection('challenges')
    .where({ challengeId: verification.challengeId, creator: openid })
    .get()
  
  if (challengeResult.data.length === 0) {
    return { success: false, error: '无权限操作' }
  }
  
  const challenge = challengeResult.data[0]
  const now = Date.now()
  
  // 更新验证状态
  await db.collection('target_verifications').doc(verificationId).update({
    data: {
      status: action === 'confirm' ? 'confirmed' : 'rejected',
      responseTime: now,
      feedback
    }
  })
  
  if (action === 'confirm') {
    // 如果确认身份，完成挑战并创建连接
    await db.collection('challenges').doc(challenge._id).update({
      data: {
        status: 'completed',
        completedBy: verification.userId,
        completedTime: now,
        updateTime: now
      }
    })
    
    // 自动创建连接
    try {
      await cloud.callFunction({
        name: 'connections',
        data: {
          action: 'createDirectConnection',
          data: {
            challengeId: verification.challengeId,
            requesterId: challenge.creator,
            targetId: verification.userId,
            targetContactInfo: verification.contactInfo,
            message: '通过身份验证确认连接'
          }
        }
      })
    } catch (error) {
      console.error('创建连接失败:', error)
    }
    
    // 发送成功通知
    try {
      await cloud.callFunction({
        name: 'notifications',
        data: {
          action: 'createNotification',
          data: {
            userId: verification.userId,
            type: 'target_identity_confirmed',
            title: '🎉 身份验证通过！',
            content: `你的身份已被确认，挑战"${challenge.target}"成功完成！你们已自动建立连接。`,
            data: {
              challengeId: verification.challengeId,
              challengeTitle: challenge.target
            }
          }
        }
      })
    } catch (error) {
      console.error('发送通知失败:', error)
    }
  } else {
    // 发送拒绝通知
    try {
      await cloud.callFunction({
        name: 'notifications',
        data: {
          action: 'createNotification',
          data: {
            userId: verification.userId,
            type: 'target_identity_rejected',
            title: '身份验证未通过',
            content: `很抱歉，你的身份验证未通过。${feedback ? '反馈：' + feedback : ''}`,
            data: {
              challengeId: verification.challengeId,
              challengeTitle: challenge.target,
              feedback
            }
          }
        }
      })
    } catch (error) {
      console.error('发送通知失败:', error)
    }
  }
  
  return {
    success: true,
    data: {
      action,
      challengeCompleted: action === 'confirm'
    }
  }
}
