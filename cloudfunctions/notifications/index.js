// 通知管理云函数
const cloud = require('wx-server-sdk')

cloud.init({ env: cloud.DYNAMIC_CURRENT_ENV })
const db = cloud.database()

exports.main = async (event, context) => {
  const wxContext = cloud.getWXContext()
  console.log('通知云函数被调用:', event.action, '用户:', wxContext.OPENID)

  try {
    switch (event.action) {
      case 'getNotifications':
        return await getNotifications(event.data, wxContext.OPENID)
      case 'markAsRead':
        return await markAsRead(event.data, wxContext.OPENID)
      case 'markAllAsRead':
        return await markAllAsRead(wxContext.OPENID)
      case 'getUnreadCount':
        return await getUnreadCount(wxContext.OPENID)
      case 'createNotification':
        return await createNotification(event.data)
      default:
        return { success: false, error: '未知操作' }
    }
  } catch (error) {
    console.error('通知云函数错误:', error)
    return { success: false, error: error.message }
  }
}

/**
 * 获取用户通知列表
 */
async function getNotifications(data, openid) {
  console.log('获取通知列表:', data)
  
  const { limit = 20, offset = 0 } = data || {}
  
  const result = await db.collection('notifications')
    .where({ userId: openid })
    .orderBy('createTime', 'desc')
    .skip(offset)
    .limit(limit)
    .get()
  
  return {
    success: true,
    data: result.data
  }
}

/**
 * 标记通知为已读
 */
async function markAsRead(data, openid) {
  console.log('标记通知为已读:', data)
  
  const { notificationId } = data
  
  await db.collection('notifications')
    .where({ _id: notificationId, userId: openid })
    .update({
      data: { isRead: true, readTime: Date.now() }
    })
  
  return { success: true }
}

/**
 * 标记所有通知为已读
 */
async function markAllAsRead(openid) {
  console.log('标记所有通知为已读:', openid)
  
  await db.collection('notifications')
    .where({ userId: openid, isRead: false })
    .update({
      data: { isRead: true, readTime: Date.now() }
    })
  
  return { success: true }
}

/**
 * 获取未读通知数量
 */
async function getUnreadCount(openid) {
  console.log('获取未读通知数量:', openid)
  
  const result = await db.collection('notifications')
    .where({ userId: openid, isRead: false })
    .count()
  
  return {
    success: true,
    data: { count: result.total }
  }
}

/**
 * 创建通知
 */
async function createNotification(data) {
  console.log('创建通知:', data)
  
  const {
    userId,
    type,
    title,
    content,
    data: notificationData = {}
  } = data
  
  const notification = {
    userId,
    type, // connection_request, connection_confirmed, connection_rejected, challenge_completed, etc.
    title,
    content,
    data: notificationData,
    isRead: false,
    createTime: Date.now()
  }
  
  const result = await db.collection('notifications').add({
    data: notification
  })
  
  return {
    success: true,
    data: { ...notification, _id: result._id }
  }
}
