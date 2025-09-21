// 连接确认云函数
const cloud = require('wx-server-sdk')

cloud.init({ env: cloud.DYNAMIC_CURRENT_ENV })
const db = cloud.database()

exports.main = async (event, context) => {
  const wxContext = cloud.getWXContext()
  console.log('连接云函数被调用:', event.action, '用户:', wxContext.OPENID)

  try {
    switch (event.action) {
      case 'requestConnection':
        return await requestConnection(event.data, wxContext.OPENID)
      case 'respondToConnection':
        return await respondToConnection(event.data, wxContext.OPENID)
      case 'getConnectionRequests':
        return await getConnectionRequests(event.data, wxContext.OPENID)
      case 'getMyConnections':
        return await getMyConnections(event.data, wxContext.OPENID)
      case 'updateContactInfo':
        return await updateContactInfo(event.data, wxContext.OPENID)
      case 'getConnectionDetails':
        return await getConnectionDetails(event.data, wxContext.OPENID)
      case 'createDirectConnection':
        return await createDirectConnection(event.data, wxContext.OPENID)
      default:
        return { success: false, error: '未知操作' }
    }
  } catch (error) {
    console.error('连接云函数错误:', error)
    return { success: false, error: error.message }
  }
}

/**
 * 发起连接请求
 */
async function requestConnection(data, openid) {
  console.log('发起连接请求:', data)
  
  const { challengeId, targetId, message, connectionType = 'professional' } = data
  
  // 验证挑战是否存在且已完成
  const challengeResult = await db.collection('challenges')
    .where({ challengeId, status: 'completed' })
    .get()
  
  if (challengeResult.data.length === 0) {
    return { success: false, error: '挑战不存在或未完成' }
  }
  
  const challenge = challengeResult.data[0]
  
  // 验证目标用户是否参与了挑战
  const isTargetInChallenge = challenge.participants.some(p => p.userId === targetId)
  if (!isTargetInChallenge) {
    return { success: false, error: '目标用户未参与此挑战' }
  }
  
  // 检查是否已经发起过连接请求
  const existingConnection = await db.collection('connections')
    .where({ 
      challengeId, 
      requesterId: openid, 
      targetId,
      status: db.command.in(['pending', 'confirmed'])
    })
    .get()
  
  if (existingConnection.data.length > 0) {
    return { success: false, error: '已经发起过连接请求' }
  }
  
  // 获取请求者信息
  const requesterResult = await db.collection('users')
    .where({ _openid: openid })
    .get()
  
  if (requesterResult.data.length === 0) {
    return { success: false, error: '用户信息不存在' }
  }
  
  const requester = requesterResult.data[0]
  
  // 构建连接路径
  const connectionPath = challenge.participants.map(p => p.nickName)
  
  const now = Date.now()
  const connectionRequest = {
    challengeId,
    requesterId: openid,
    targetId,
    status: 'pending',
    requestTime: now,
    responseTime: null,
    connectionType,
    message: message || '',
    contactInfo: {},
    metadata: {
      challengeTitle: challenge.target,
      connectionPath,
      pathLength: challenge.participants.length,
      requesterInfo: {
        nickName: requester.nickName,
        avatarUrl: requester.avatarUrl
      }
    },
    expiresAt: now + (7 * 24 * 60 * 60 * 1000) // 7天后过期
  }
  
  const result = await db.collection('connections').add({
    data: connectionRequest
  })
  
  // 发送通知给目标用户
  try {
    await sendConnectionNotification(targetId, connectionRequest, 'new_request')
  } catch (error) {
    console.error('发送通知失败:', error)
  }
  
  return {
    success: true,
    data: { ...connectionRequest, _id: result._id }
  }
}

/**
 * 响应连接请求
 */
async function respondToConnection(data, openid) {
  console.log('响应连接请求:', data)
  
  const { connectionId, response, contactInfo = {} } = data // response: 'confirm' | 'reject'
  
  // 获取连接请求
  const connectionResult = await db.collection('connections')
    .where({ _id: connectionId, targetId: openid, status: 'pending' })
    .get()
  
  if (connectionResult.data.length === 0) {
    return { success: false, error: '连接请求不存在或已处理' }
  }
  
  const connection = connectionResult.data[0]
  const now = Date.now()
  
  // 检查是否过期
  if (connection.expiresAt && now > connection.expiresAt) {
    await db.collection('connections').doc(connectionId).update({
      data: { status: 'expired' }
    })
    return { success: false, error: '连接请求已过期' }
  }
  
  let updateData = {
    status: response === 'confirm' ? 'confirmed' : 'rejected',
    responseTime: now
  }
  
  // 如果确认连接，添加联系方式
  if (response === 'confirm' && contactInfo) {
    // 获取目标用户的联系方式偏好
    const userResult = await db.collection('users')
      .where({ _openid: openid })
      .get()
    
    if (userResult.data.length > 0) {
      const user = userResult.data[0]
      const userContactInfo = user.contactInfo || {}
      
      // 根据用户设置决定分享哪些联系方式
      const sharedContactInfo = {}
      Object.keys(userContactInfo).forEach(key => {
        if (userContactInfo[key] && userContactInfo[key].shareOnConfirm) {
          sharedContactInfo[key] = userContactInfo[key].value
        }
      })
      
      // 合并用户提供的额外联系方式
      updateData.contactInfo = { ...sharedContactInfo, ...contactInfo }
    }
  }
  
  await db.collection('connections').doc(connectionId).update({
    data: updateData
  })
  
  // 发送通知给请求者
  try {
    await sendConnectionNotification(connection.requesterId, {
      ...connection,
      ...updateData
    }, response === 'confirm' ? 'confirmed' : 'rejected')
  } catch (error) {
    console.error('发送通知失败:', error)
  }
  
  // 如果确认连接，更新用户统计
  if (response === 'confirm') {
    try {
      await updateConnectionStats(connection.requesterId, connection.targetId)
    } catch (error) {
      console.error('更新统计失败:', error)
    }
  }
  
  return {
    success: true,
    data: { ...connection, ...updateData }
  }
}

/**
 * 获取连接请求列表
 */
async function getConnectionRequests(data, openid) {
  console.log('获取连接请求:', data)
  
  const { type = 'received', status, limit = 20 } = data
  
  let query = db.collection('connections')
  
  if (type === 'received') {
    query = query.where({ targetId: openid })
  } else if (type === 'sent') {
    query = query.where({ requesterId: openid })
  }
  
  if (status) {
    query = query.where({ status })
  }
  
  const result = await query
    .orderBy('requestTime', 'desc')
    .limit(limit)
    .get()
  
  return {
    success: true,
    data: result.data
  }
}

/**
 * 获取我的连接列表
 */
async function getMyConnections(data, openid) {
  console.log('获取我的连接:', data)
  
  const { limit = 50 } = data
  
  const result = await db.collection('connections')
    .where({
      status: 'confirmed',
      [db.command.or]: [
        { requesterId: openid },
        { targetId: openid }
      ]
    })
    .orderBy('responseTime', 'desc')
    .limit(limit)
    .get()
  
  return {
    success: true,
    data: result.data
  }
}

/**
 * 更新联系方式
 */
async function updateContactInfo(data, openid) {
  console.log('更新联系方式:', data)
  
  const result = await db.collection('users')
    .where({ _openid: openid })
    .get()
  
  if (result.data.length === 0) {
    return { success: false, error: '用户不存在' }
  }
  
  const user = result.data[0]
  
  await db.collection('users').doc(user._id).update({
    data: {
      contactInfo: data.contactInfo,
      'settings.connectionPreferences': data.connectionPreferences || user.settings?.connectionPreferences
    }
  })
  
  return { success: true, message: '联系方式更新成功' }
}

/**
 * 获取连接详情
 */
async function getConnectionDetails(data, openid) {
  console.log('获取连接详情:', data)
  
  const { connectionId } = data
  
  const result = await db.collection('connections')
    .where({ 
      _id: connectionId,
      [db.command.or]: [
        { requesterId: openid },
        { targetId: openid }
      ]
    })
    .get()
  
  if (result.data.length === 0) {
    return { success: false, error: '连接不存在或无权限查看' }
  }
  
  return {
    success: true,
    data: result.data[0]
  }
}

/**
 * 发送连接通知
 */
async function sendConnectionNotification(userId, connection, type) {
  console.log('发送连接通知:', userId, type, connection.challengeId)
  
  let title, content
  const requesterName = connection.metadata?.requesterInfo?.nickName || '用户'
  const challengeTitle = connection.metadata?.challengeTitle || '挑战'
  
  switch (type) {
    case 'new_request':
      title = '新的连接请求'
      content = `${requesterName}想要通过"${challengeTitle}"挑战与你建立连接`
      break
    case 'confirmed':
      title = '连接已确认'
      content = `你与${requesterName}的连接请求已被确认，可以开始交流了！`
      break
    case 'rejected':
      title = '连接被拒绝'
      content = `你向${requesterName}发起的连接请求被拒绝了`
      break
    default:
      title = '连接通知'
      content = '你有新的连接相关消息'
  }
  
  try {
    await cloud.callFunction({
      name: 'notifications',
      data: {
        action: 'createNotification',
        data: {
          userId,
          type: `connection_${type}`,
          title,
          content,
          data: {
            connectionId: connection._id,
            challengeId: connection.challengeId,
            challengeTitle,
            requesterName
          }
        }
      }
    })
  } catch (error) {
    console.error('创建通知失败:', error)
  }
}

/**
 * 更新连接统计
 */
async function updateConnectionStats(requesterId, targetId) {
  console.log('更新连接统计:', requesterId, targetId)
  
  // 更新双方的连接统计
  const updatePromises = [requesterId, targetId].map(async (userId) => {
    try {
      const userResult = await db.collection('users')
        .where({ _openid: userId })
        .get()
      
      if (userResult.data.length > 0) {
        const user = userResult.data[0]
        const currentProfile = user.profile || {}
        
        await db.collection('users').doc(user._id).update({
          data: {
            'profile.successfulConnections': (currentProfile.successfulConnections || 0) + 1,
            'profile.connectionValue': (currentProfile.connectionValue || 0) + 10
          }
        })
      }
    } catch (error) {
      console.error('更新用户统计失败:', userId, error)
    }
  })
  
  await Promise.all(updatePromises)
}

/**
 * 直接创建已确认的连接（用于身份验证通过后）
 */
async function createDirectConnection(data, openid) {
  console.log('直接创建连接:', data)
  
  const { challengeId, requesterId, targetId, targetContactInfo, message } = data
  
  // 验证挑战是否存在且已完成
  const challengeResult = await db.collection('challenges')
    .where({ challengeId, status: 'completed' })
    .get()
  
  if (challengeResult.data.length === 0) {
    return { success: false, error: '挑战不存在或未完成' }
  }
  
  const challenge = challengeResult.data[0]
  
  // 获取请求者信息
  const requesterResult = await db.collection('users')
    .where({ _openid: requesterId })
    .get()
  
  if (requesterResult.data.length === 0) {
    return { success: false, error: '请求者信息不存在' }
  }
  
  const requester = requesterResult.data[0]
  
  // 构建连接路径
  const connectionPath = challenge.participants.map(p => p.nickName)
  
  const now = Date.now()
  const connection = {
    challengeId,
    requesterId,
    targetId,
    status: 'confirmed',
    requestTime: now,
    responseTime: now,
    connectionType: 'professional',
    message: message || '通过身份验证建立连接',
    contactInfo: targetContactInfo || {},
    metadata: {
      challengeTitle: challenge.target,
      connectionPath,
      pathLength: challenge.participants.length,
      requesterInfo: {
        nickName: requester.nickName,
        avatarUrl: requester.avatarUrl
      }
    },
    isDirectConnection: true // 标记为直接连接
  }
  
  const result = await db.collection('connections').add({
    data: connection
  })
  
  // 更新双方的连接统计
  try {
    await updateConnectionStats(requesterId, targetId)
  } catch (error) {
    console.error('更新连接统计失败:', error)
  }
  
  return {
    success: true,
    data: { ...connection, _id: result._id }
  }
}
