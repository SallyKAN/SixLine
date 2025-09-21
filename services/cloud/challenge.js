/**
 * 挑战相关云开发服务
 */

/**
 * 创建挑战
 */
export async function createChallenge(challengeData) {
  try {
    const result = await wx.cloud.callFunction({
      name: 'challenges',
      data: {
        action: 'create',
        data: challengeData
      }
    })
    
    if (result.result.success) {
      return {
        success: true,
        data: result.result.data
      }
    } else {
      throw new Error(result.result.error)
    }
  } catch (error) {
    console.error('创建挑战失败:', error)
    return {
      success: false,
      error: error.message
    }
  }
}

/**
 * 获取挑战详情
 */
export async function getChallenge(challengeId) {
  try {
    const result = await wx.cloud.callFunction({
      name: 'challenges',
      data: {
        action: 'get',
        data: { challengeId }
      }
    })
    
    if (result.result.success) {
      return {
        success: true,
        data: result.result.data
      }
    } else {
      throw new Error(result.result.error)
    }
  } catch (error) {
    console.error('获取挑战失败:', error)
    return {
      success: false,
      error: error.message
    }
  }
}

/**
 * 参与挑战
 */
export async function joinChallenge(challengeId, inviterId) {
  try {
    const result = await wx.cloud.callFunction({
      name: 'challenges',
      data: {
        action: 'join',
        data: { challengeId, inviterId }
      }
    })
    
    if (result.result.success) {
      return {
        success: true,
        data: result.result.data
      }
    } else {
      throw new Error(result.result.error)
    }
  } catch (error) {
    console.error('参与挑战失败:', error)
    return {
      success: false,
      error: error.message
    }
  }
}

/**
 * 获取挑战列表
 */
export async function getChallengeList(options = {}) {
  try {
    const result = await wx.cloud.callFunction({
      name: 'challenges',
      data: {
        action: 'list',
        data: options
      }
    })
    
    if (result.result.success) {
      return {
        success: true,
        data: result.result.data
      }
    } else {
      throw new Error(result.result.error)
    }
  } catch (error) {
    console.error('获取挑战列表失败:', error)
    return {
      success: false,
      error: error.message
    }
  }
}

/**
 * 更新挑战
 */
export async function updateChallenge(challengeId, updates) {
  try {
    const result = await wx.cloud.callFunction({
      name: 'challenges',
      data: {
        action: 'update',
        data: { challengeId, updates }
      }
    })
    
    if (result.result.success) {
      return {
        success: true,
        data: result.result.data
      }
    } else {
      throw new Error(result.result.error)
    }
  } catch (error) {
    console.error('更新挑战失败:', error)
    return {
      success: false,
      error: error.message
    }
  }
}
