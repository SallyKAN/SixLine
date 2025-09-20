/**
 * 用户管理工具
 */
import storage from '../services/utils/storage.js';

/**
 * 获取当前用户信息
 */
export function getCurrentUser() {
  return storage.get('userInfo', true);
}

/**
 * 设置当前用户信息
 */
export function setCurrentUser(userInfo) {
  storage.set('userInfo', userInfo, true);
  storage.set('userId', userInfo.id, true);
  return true;
}

/**
 * 生成随机用户信息
 */
export function generateRandomUser() {
  const adjectives = ['聪明的', '勇敢的', '友善的', '机智的', '热情的', '乐观的', '勤奋的', '创新的'];
  const nouns = ['探索者', '冒险家', '梦想家', '创造者', '领导者', '学习者', '实践者', '思考者'];
  
  const randomAdjective = adjectives[Math.floor(Math.random() * adjectives.length)];
  const randomNoun = nouns[Math.floor(Math.random() * nouns.length)];
  
  return {
    id: 'USER_' + Date.now() + '_' + Math.floor(Math.random() * 1000),
    name: randomAdjective + randomNoun,
    avatar: '👤',
    createTime: Date.now()
  };
}

/**
 * 获取用户显示名称
 */
export function getUserDisplayName(userId) {
  if (!userId || userId === '我') {
    return '我';
  }
  
  const currentUser = getCurrentUser();
  if (currentUser && currentUser.id === userId) {
    // 优先使用微信昵称，如果没有则使用生成的名称
    return currentUser.nickName || currentUser.name || '用户';
  }
  
  // 从挑战参与者中查找用户
  const challenges = storage.get('challenges', true) || [];
  for (const challenge of challenges) {
    if (challenge.participants) {
      const participant = challenge.participants.find(p => p.id === userId);
      if (participant) {
        // 优先使用微信昵称，如果没有则使用生成的名称
        return participant.nickName || participant.name || '用户';
      }
    }
  }
  
  return '朋友'; // 如果找不到，返回友好的默认名称
}

/**
 * 获取用户头像
 */
export function getUserAvatar(userId) {
  if (!userId || userId === '我') {
    return '👤';
  }
  
  const currentUser = getCurrentUser();
  if (currentUser && currentUser.id === userId) {
    return currentUser.avatar;
  }
  
  // 从挑战参与者中查找用户
  const challenges = storage.get('challenges', true) || [];
  for (const challenge of challenges) {
    if (challenge.participants) {
      const participant = challenge.participants.find(p => p.id === userId);
      if (participant) {
        return participant.avatar;
      }
    }
  }
  
  return '👤'; // 默认头像
}

/**
 * 检查用户是否已参与挑战
 */
export function hasUserJoinedChallenge(challengeId, userId) {
  const challenges = storage.get('challenges', true) || [];
  const challenge = challenges.find(c => c.id === challengeId);
  
  if (challenge && challenge.participants) {
    return challenge.participants.some(p => p.id === userId);
  }
  
  return false;
}

/**
 * 获取挑战的参与者列表
 */
export function getChallengeParticipants(challengeId) {
  const challenges = storage.get('challenges', true) || [];
  const challenge = challenges.find(c => c.id === challengeId);
  
  if (challenge && challenge.participants) {
    return challenge.participants;
  }
  
  return [];
} 