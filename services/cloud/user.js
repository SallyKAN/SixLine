/**
 * 用户相关云开发服务
 */

/**
 * 注册/更新用户信息
 */
export async function registerUser(userInfo) {
  try {
    const result = await wx.cloud.callFunction({
      name: 'users',
      data: {
        action: 'register',
        data: userInfo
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
    console.error('注册用户失败:', error)
    return {
      success: false,
      error: error.message
    }
  }
}

/**
 * 获取用户资料
 */
export async function getUserProfile() {
  try {
    const result = await wx.cloud.callFunction({
      name: 'users',
      data: {
        action: 'getProfile'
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
    console.error('获取用户资料失败:', error)
    return {
      success: false,
      error: error.message
    }
  }
}

/**
 * 更新用户资料
 */
export async function updateUserProfile(userInfo) {
  try {
    const result = await wx.cloud.callFunction({
      name: 'users',
      data: {
        action: 'updateProfile',
        data: userInfo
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
    console.error('更新用户资料失败:', error)
    return {
      success: false,
      error: error.message
    }
  }
}

/**
 * 获取用户统计信息
 */
export async function getUserStats() {
  try {
    const result = await wx.cloud.callFunction({
      name: 'users',
      data: {
        action: 'getStats'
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
    console.error('获取用户统计失败:', error)
    return {
      success: false,
      error: error.message
    }
  }
}
