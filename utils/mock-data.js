/**
 * 模拟数据工具
 */
import storage from '../services/utils/storage.js';

/**
 * 初始化模拟数据
 */
export function initMockData() {
  // 检查是否已经初始化过
  const isInitialized = storage.get('mockDataInitialized', true);
  if (isInitialized) return;

  // 创建示例挑战数据
  const mockChallenges = [
    {
      id: 'challenge_001',
      target: '连接NASA工程师',
      description: '我想联系一位在NASA工作的工程师',
      tags: ['科技'],
      difficulty: {
        level: 'very-hard',
        text: '极难',
        stars: 5,
        description: '跨国或特殊领域，挑战极大'
      },
      status: 'ongoing',
      steps: 2,
      progress: 33,
      createTime: new Date('2024-01-15 10:30:00').getTime(),
      creator: 'USER001',
      path: ['销售(上海)', '留学生(纽约)'],
      currentHolder: 'USER003',
      participants: [
        { id: 'USER001', name: '发起人', nickName: '发起人', avatar: '👤', joinTime: new Date('2024-01-15 10:30:00').getTime() },
        { id: 'USER002', name: '李四', nickName: '李四', avatar: '👥', joinTime: new Date('2024-01-15 11:00:00').getTime() },
        { id: 'USER003', name: '王五', nickName: '王五', avatar: '👤', joinTime: new Date('2024-01-15 12:00:00').getTime() }
      ]
    },
    {
      id: 'challenge_002',
      target: '连接清华大学学生',
      description: '我想联系一位清华大学的学生',
      tags: ['教育'],
      difficulty: {
        level: 'easy',
        text: '简单',
        stars: 2,
        description: '相对容易接触的群体'
      },
      status: 'completed',
      steps: 3,
      progress: 100,
      createTime: new Date('2024-01-10 14:20:00').getTime(),
      creator: 'USER001',
      path: ['程序员(深圳)', '校友(北京)', '清华大学学生'],
      finalDegree: 3,
      completedTime: new Date('2024-01-12 16:45:00').getTime(),
      participants: [
        { id: 'USER001', name: '发起人', nickName: '发起人', avatar: '👤', joinTime: new Date('2024-01-10 14:20:00').getTime() },
        { id: 'USER004', name: '张三', nickName: '张三', avatar: '👥', joinTime: new Date('2024-01-10 15:00:00').getTime() },
        { id: 'USER005', name: '清华大学学生', nickName: '清华大学学生', avatar: '🎓', joinTime: new Date('2024-01-12 16:45:00').getTime() }
      ]
    },
    {
      id: 'challenge_003',
      target: '连接马云',
      description: '我想联系阿里巴巴的马云',
      tags: ['商业'],
      difficulty: {
        level: 'hard',
        text: '困难',
        stars: 5,
        description: '顶级人物，需要很强的社交网络'
      },
      status: 'failed',
      steps: 5,
      progress: 83,
      createTime: new Date('2024-01-08 09:15:00').getTime(),
      creator: 'USER001',
      path: ['程序员(深圳)', '投资人(杭州)', '创业者(杭州)', '阿里员工(杭州)', '阿里高管(杭州)'],
      failedReason: '超过6步限制',
      participants: [
        { id: 'USER001', name: '发起人', nickName: '发起人', avatar: '👤', joinTime: new Date('2024-01-08 09:15:00').getTime() },
        { id: 'USER006', name: '投资人', nickName: '投资人', avatar: '💰', joinTime: new Date('2024-01-08 10:00:00').getTime() },
        { id: 'USER007', name: '创业者', nickName: '创业者', avatar: '🚀', joinTime: new Date('2024-01-08 11:00:00').getTime() },
        { id: 'USER008', name: '阿里员工', nickName: '阿里员工', avatar: '👔', joinTime: new Date('2024-01-08 12:00:00').getTime() },
        { id: 'USER009', name: '阿里高管', nickName: '阿里高管', avatar: '👑', joinTime: new Date('2024-01-08 13:00:00').getTime() }
      ]
    }
  ];

  // 保存模拟数据
  storage.set('challenges', mockChallenges, true);
  storage.set('connectionCount', 1, true);
  storage.set('mockDataInitialized', true, true);
}

/**
 * 修复现有挑战数据格式（不删除用户创建的挑战）
 */
export function fixChallengeDataFormat() {
  const challenges = storage.get('challenges', true) || [];
  
  // 修复每个挑战的参与者数据格式
  const fixedChallenges = challenges.map(challenge => {
    if (challenge.participants) {
      challenge.participants = challenge.participants.map(participant => {
        // 确保每个参与者都有 nickName 字段
        if (!participant.nickName && participant.name) {
          participant.nickName = participant.name;
        }
        return participant;
      });
    }
    return challenge;
  });
  
  // 保存修复后的数据
  storage.set('challenges', fixedChallenges, true);
}

/**
 * 创建新挑战
 */
export function createNewChallenge(target, description, tags, difficulty) {
  console.log('开始创建新挑战:', { target, description, tags, difficulty });
  
  const challenges = storage.get('challenges', true) || [];
  const currentUser = storage.get('userInfo', true);
  
  console.log('创建前的挑战数量:', challenges.length);
  console.log('当前用户:', currentUser);
  
  const newChallenge = {
    id: 'challenge_' + Date.now(),
    target: target,
    description: description,
    tags: tags || [],
    difficulty: difficulty,
    status: 'ongoing',
    steps: 0,
    progress: 0,
    createTime: Date.now(),
    creator: currentUser ? currentUser.id : 'USER001',
    path: [],
    currentHolder: currentUser ? currentUser.id : 'USER001',
    participants: [
      {
        id: currentUser ? currentUser.id : 'USER001',
        name: currentUser ? (currentUser.nickName || currentUser.name) : '发起人',
        nickName: currentUser ? (currentUser.nickName || currentUser.name) : '发起人',
        avatar: currentUser ? currentUser.avatar : '👤',
        avatarUrl: currentUser ? currentUser.avatarUrl : null,
        joinTime: Date.now()
      }
    ]
  };

  console.log('新创建的挑战:', newChallenge);
  
  challenges.unshift(newChallenge);
  storage.set('challenges', challenges, true);
  
  console.log('保存后的挑战数量:', challenges.length);
  console.log('保存后的挑战IDs:', challenges.map(c => c.id));
  
  return newChallenge;
}

/**
 * 添加挑战参与者
 */
export function addChallengeParticipant(challengeId, userInfo) {
  const challenges = storage.get('challenges', true) || [];
  const challengeIndex = challenges.findIndex(c => c.id === challengeId);
  
  if (challengeIndex !== -1) {
    const challenge = challenges[challengeIndex];
    
    // 检查用户是否已经参与
    const existingParticipant = challenge.participants.find(p => p.id === userInfo.id);
    if (existingParticipant) {
      return challenge; // 用户已经参与
    }
    
    // 添加新参与者
    challenge.participants.push({
      id: userInfo.id,
      name: userInfo.nickName || userInfo.name || '用户',
      nickName: userInfo.nickName, // 保存微信昵称
      avatar: userInfo.avatar || '👤', // emoji头像作为备选
      avatarUrl: userInfo.avatarUrl, // 保存真实头像URL
      joinTime: Date.now()
    });
    
    // 更新步数
    challenge.steps = challenge.participants.length - 1;
    challenge.progress = Math.min((challenge.steps / 6) * 100, 100);
    challenge.currentHolder = userInfo.id;
    
    // 更新路径
    challenge.path.push(`${userInfo.name}(${userInfo.avatar})`);
    
    // 检查是否达到6步限制
    if (challenge.steps >= 6) {
      challenge.status = 'failed';
      challenge.failedReason = '超过6步限制';
    }
    
    challenges[challengeIndex] = challenge;
    storage.set('challenges', challenges, true);
    
    return challenge;
  }
  
  return null;
}

/**
 * 获取挑战的用户链
 */
export function getChallengeUserChain(challengeId) {
  const challenges = storage.get('challenges', true) || [];
  const challenge = challenges.find(c => c.id === challengeId);
  
  if (challenge && challenge.participants) {
    // 确保发起人始终在第一位
    const participants = [...challenge.participants];
    const creatorId = challenge.creator;
    
    // 找到发起人
    const creatorIndex = participants.findIndex(p => p.id === creatorId);
    if (creatorIndex > 0) {
      // 如果发起人不在第一位，将其移到第一位
      const creator = participants.splice(creatorIndex, 1)[0];
      participants.unshift(creator);
    }
    
    return participants.map(participant => ({
      avatar: participant.avatar || '👤', // 保留emoji作为备选
      avatarUrl: participant.avatarUrl, // 真实头像URL
      name: participant.nickName || participant.name || '用户',
      id: participant.id,
      isCreator: participant.id === creatorId // 标记是否为发起人
    }));
  }
  
  return [];
}

/**
 * 更新挑战状态
 */
export function updateChallenge(challengeId, updates) {
  const challenges = storage.get('challenges', true) || [];
  const index = challenges.findIndex(function(c) {
    return c.id === challengeId;
  });
  
  if (index !== -1) {
    // 合并对象，避免使用展开语法
    const updatedChallenge = {};
    for (var key in challenges[index]) {
      updatedChallenge[key] = challenges[index][key];
    }
    for (var key in updates) {
      updatedChallenge[key] = updates[key];
    }
    
    challenges[index] = updatedChallenge;
    storage.set('challenges', challenges, true);
    return challenges[index];
  }
  
  return null;
}

/**
 * 增加连接次数
 */
export function incrementConnectionCount() {
  const currentCount = storage.get('connectionCount', true) || 0;
  storage.set('connectionCount', currentCount + 1, true);
} 