/**
 * 数据服务适配器
 * 支持云开发和本地存储的混合模式
 */

import * as cloudChallenge from './cloud/challenge.js'
import * as cloudUser from './cloud/user.js'
import * as mockData from '../utils/mock-data.js'
import storage from './utils/storage.js'

const app = getApp()

/**
 * 检查是否启用云开发
 */
function isCloudEnabled() {
  return app.globalData.cloudEnabled && wx.cloud
}

/**
 * 创建挑战
 */
export async function createChallenge(challengeData) {
  if (isCloudEnabled()) {
    console.log('使用云开发创建挑战')
    const result = await cloudChallenge.createChallenge(challengeData)
    
    if (result.success) {
      // 同时保存到本地作为缓存
      const challenges = storage.get('challenges', true) || []
      challenges.unshift({
        id: result.data.challengeId,
        challengeId: result.data.challengeId,
        ...result.data
      })
      storage.set('challenges', challenges, true)
    }
    
    return result
  } else {
    console.log('使用本地存储创建挑战')
    // 使用本地模拟数据
    const challenge = mockData.createNewChallenge(
      challengeData.target,
      challengeData.description,
      challengeData.tags,
      challengeData.difficulty
    )
    
    return {
      success: true,
      data: challenge
    }
  }
}

/**
 * 获取挑战详情
 */
export async function getChallenge(challengeId) {
  if (isCloudEnabled()) {
    console.log('使用云开发获取挑战:', challengeId)
    const result = await cloudChallenge.getChallenge(challengeId)
    
    if (result.success) {
      // 更新本地缓存
      const challenges = storage.get('challenges', true) || []
      const index = challenges.findIndex(c => c.id === challengeId || c.challengeId === challengeId)
      if (index !== -1) {
        challenges[index] = {
          id: result.data.challengeId,
          challengeId: result.data.challengeId,
          ...result.data
        }
        storage.set('challenges', challenges, true)
      }
    } else {
      // 云开发失败，尝试本地数据
      console.log('云开发获取失败，尝试本地数据')
      const challenges = storage.get('challenges', true) || []
      const challenge = challenges.find(c => c.id === challengeId || c.challengeId === challengeId)
      
      if (challenge) {
        return {
          success: true,
          data: challenge
        }
      }
    }
    
    return result
  } else {
    console.log('使用本地存储获取挑战:', challengeId)
    // 使用本地存储
    const challenges = storage.get('challenges', true) || []
    const challenge = challenges.find(c => c.id === challengeId || c.challengeId === challengeId)
    
    if (challenge) {
      return {
        success: true,
        data: challenge
      }
    } else {
      return {
        success: false,
        error: 'Challenge not found'
      }
    }
  }
}

/**
 * 参与挑战
 */
export async function joinChallenge(challengeId, inviterId, userInfo) {
  if (isCloudEnabled()) {
    console.log('使用云开发参与挑战')
    const result = await cloudChallenge.joinChallenge(challengeId, inviterId)
    
    if (result.success) {
      // 更新本地缓存
      const challenge = await getChallenge(challengeId)
      if (challenge.success) {
        // 本地缓存会在 getChallenge 中更新
      }
    }
    
    return result
  } else {
    console.log('使用本地存储参与挑战')
    // 使用本地模拟数据
    const updatedChallenge = mockData.addChallengeParticipant(challengeId, userInfo)
    
    if (updatedChallenge) {
      return {
        success: true,
        data: updatedChallenge
      }
    } else {
      return {
        success: false,
        error: 'Failed to join challenge'
      }
    }
  }
}

/**
 * 获取挑战列表
 */
export async function getChallengeList(options = {}) {
  if (isCloudEnabled()) {
    console.log('使用云开发获取挑战列表')
    const result = await cloudChallenge.getChallengeList(options)
    
    if (result.success) {
      // 更新本地缓存
      const challenges = result.data.map(challenge => ({
        id: challenge.challengeId,
        challengeId: challenge.challengeId,
        ...challenge
      }))
      storage.set('challenges', challenges, true)
    }
    
    return result
  } else {
    console.log('使用本地存储获取挑战列表')
    // 使用本地存储
    const challenges = storage.get('challenges', true) || []
    
    return {
      success: true,
      data: challenges
    }
  }
}

/**
 * 注册/更新用户信息
 */
export async function registerUser(userInfo) {
  if (isCloudEnabled()) {
    console.log('使用云开发注册用户')
    const result = await cloudUser.registerUser(userInfo)
    
    if (result.success) {
      // 同时保存到本地
      storage.set('userInfo', {
        id: result.data._openid,
        openid: result.data._openid,
        ...result.data
      }, true)
    }
    
    return result
  } else {
    console.log('使用本地存储注册用户')
    // 使用本地存储
    const currentUser = storage.get('userInfo', true) || {}
    const updatedUser = {
      ...currentUser,
      ...userInfo,
      id: currentUser.id || 'USER_' + Date.now() + '_' + Math.floor(Math.random() * 1000),
      hasWechatAuth: true,
      lastUpdateTime: Date.now()
    }
    
    storage.set('userInfo', updatedUser, true)
    
    return {
      success: true,
      data: updatedUser
    }
  }
}

/**
 * 获取用户统计信息
 */
export async function getUserStats() {
  if (isCloudEnabled()) {
    console.log('使用云开发获取用户统计')
    return await cloudUser.getUserStats()
  } else {
    console.log('使用本地存储获取用户统计')
    // 使用本地计算
    const challenges = storage.get('challenges', true) || []
    const currentUser = storage.get('userInfo', true)
    
    if (!currentUser) {
      return {
        success: false,
        error: 'User not found'
      }
    }

    const userChallenges = challenges.filter(challenge => 
      challenge.creator === currentUser.id || challenge.createdBy === currentUser.id
    )

    const completedChallenges = userChallenges.filter(challenge => 
      challenge.status === 'completed'
    )

    const successRate = userChallenges.length > 0 ? 
      Math.round((completedChallenges.length / userChallenges.length) * 100) : 0

    return {
      success: true,
      data: {
        totalChallenges: userChallenges.length,
        completedChallenges: completedChallenges.length,
        connectionValue: 0,
        successRate: successRate
      }
    }
  }
}
