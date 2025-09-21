// 用户管理云函数
const cloud = require('wx-server-sdk')

cloud.init({ env: cloud.DYNAMIC_CURRENT_ENV })
const db = cloud.database()

exports.main = async (event, context) => {
  const wxContext = cloud.getWXContext()
  console.log('用户云函数被调用:', event.action, '用户:', wxContext.OPENID)

  try {
    switch (event.action) {
      case 'register':
        return await registerUser(event.data, wxContext.OPENID)
      case 'getProfile':
        return await getUserProfile(wxContext.OPENID)
      case 'updateProfile':
        return await updateUserProfile(event.data, wxContext.OPENID)
      case 'getStats':
        return await getUserStats(wxContext.OPENID)
      case 'updateStats':
        return await updateUserStats(event.data, wxContext.OPENID)
      case 'getLeaderboard':
        return await getLeaderboard(event.data)
      default:
        return { success: false, error: '未知操作' }
    }
  } catch (error) {
    console.error('用户云函数错误:', error)
    return { success: false, error: error.message }
  }
}

/**
 * 用户注册/更新信息
 */
async function registerUser(data, openid) {
  console.log('注册/更新用户:', data)
  
  const { nickName, avatarUrl } = data
  
  // 检查用户是否已存在
  const existingUser = await db.collection('users').where({
    _openid: openid
  }).get()
  
  const now = Date.now()
  
  if (existingUser.data.length > 0) {
    // 用户已存在，更新信息
    const user = existingUser.data[0]
    const updateData = {
      nickName,
      avatarUrl,
      lastLoginTime: now
    }
    
    await db.collection('users').doc(user._id).update({
      data: updateData
    })
    
    console.log('用户信息更新成功')
    return {
      success: true,
      data: {
        ...user,
        ...updateData
      }
    }
  } else {
    // 新用户，创建记录
    const newUser = {
      _openid: openid,
      nickName,
      avatarUrl,
      createTime: now,
      lastLoginTime: now,
      profile: {
        connectionValue: 0,
        challengesCreated: 0,
        challengesJoined: 0,
        successRate: 0,
        level: 1,
        points: 0,
        completedChallenges: 0
      },
      settings: {
        allowNotification: true,
        isPublicProfile: true
      }
    }
    
    const result = await db.collection('users').add({
      data: newUser
    })
    
    console.log('新用户创建成功:', result._id)
    return {
      success: true,
      data: {
        ...newUser,
        _id: result._id
      }
    }
  }
}

/**
 * 获取用户资料
 */
async function getUserProfile(openid) {
  console.log('获取用户资料:', openid)
  
  const result = await db.collection('users').where({
    _openid: openid
  }).get()
  
  if (result.data.length === 0) {
    return { success: false, error: '用户不存在' }
  }
  
  const user = result.data[0]
  
  // 更新最后登录时间
  await db.collection('users').doc(user._id).update({
    data: {
      lastLoginTime: Date.now()
    }
  })
  
  return {
    success: true,
    data: user
  }
}

/**
 * 更新用户资料
 */
async function updateUserProfile(data, openid) {
  console.log('更新用户资料:', data)
  
  const result = await db.collection('users').where({
    _openid: openid
  }).get()
  
  if (result.data.length === 0) {
    return { success: false, error: '用户不存在' }
  }
  
  const user = result.data[0]
  
  await db.collection('users').doc(user._id).update({
    data: {
      ...data,
      lastLoginTime: Date.now()
    }
  })
  
  return { success: true, message: '资料更新成功' }
}

/**
 * 获取用户统计信息
 */
async function getUserStats(openid) {
  console.log('获取用户统计:', openid)
  
  // 获取用户信息
  const userResult = await db.collection('users').where({
    _openid: openid
  }).get()
  
  if (userResult.data.length === 0) {
    return { success: false, error: '用户不存在' }
  }
  
  const user = userResult.data[0]
  
  // 获取用户创建的挑战
  const createdChallenges = await db.collection('challenges').where({
    creator: openid
  }).get()
  
  // 获取用户参与的挑战
  const participatedChallenges = await db.collection('challenges').where({
    'participants.userId': openid
  }).get()
  
  // 计算统计数据
  const totalCreated = createdChallenges.data.length
  const totalParticipated = participatedChallenges.data.length
  const completedChallenges = createdChallenges.data.filter(c => c.status === 'completed').length
  const successRate = totalCreated > 0 ? Math.round((completedChallenges / totalCreated) * 100) : 0
  
  // 计算连接值（基于成功挑战的步数）
  let connectionValue = 0
  createdChallenges.data.forEach(challenge => {
    if (challenge.status === 'completed') {
      connectionValue += challenge.steps || 0
    }
  })
  
  const stats = {
    ...user.profile,
    challengesCreated: totalCreated,
    challengesJoined: totalParticipated,
    completedChallenges: completedChallenges,
    connectionValue: connectionValue,
    successRate: successRate
  }
  
  // 更新用户统计到数据库
  await db.collection('users').doc(user._id).update({
    data: {
      profile: stats
    }
  })
  
  return {
    success: true,
    data: stats
  }
}

/**
 * 更新用户统计（内部调用）
 */
async function updateUserStats(data, openid) {
  console.log('更新用户统计:', data)
  
  const result = await db.collection('users').where({
    _openid: openid
  }).get()
  
  if (result.data.length === 0) {
    return { success: false, error: '用户不存在' }
  }
  
  const user = result.data[0]
  const currentProfile = user.profile || {}
  
  // 合并统计数据
  const updatedProfile = {
    ...currentProfile,
    ...data
  }
  
  await db.collection('users').doc(user._id).update({
    data: {
      profile: updatedProfile
    }
  })
  
  return { success: true, data: updatedProfile }
}

/**
 * 获取排行榜
 */
async function getLeaderboard(data) {
  console.log('获取排行榜:', data)
  
  const { type = 'connectionValue', limit = 10 } = data || {}
  
  // 根据类型排序
  let orderBy = 'profile.connectionValue'
  if (type === 'challengesCreated') {
    orderBy = 'profile.challengesCreated'
  } else if (type === 'successRate') {
    orderBy = 'profile.successRate'
  }
  
  const result = await db.collection('users')
    .orderBy(orderBy, 'desc')
    .limit(limit)
    .get()
  
  // 脱敏处理
  const leaderboard = result.data.map((user, index) => ({
    rank: index + 1,
    nickName: user.nickName,
    avatarUrl: user.avatarUrl,
    profile: user.profile,
    isCurrentUser: false // 前端会设置
  }))
  
  return {
    success: true,
    data: leaderboard
  }
}
