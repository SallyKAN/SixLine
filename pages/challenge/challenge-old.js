// pages/challenge/challenge.js
import storage from '../../services/utils/storage.js';
import { addChallengeParticipant, getChallengeUserChain } from '../../utils/mock-data.js';

const app = getApp();
import { getCurrentUser, getUserDisplayName, getUserAvatar } from '../../utils/user-manager.js';

Page({
  data: {
    challenge: null,
    inviterName: '',
    progressWidth: 0,
    progressText: '',
    participantsCount: 0,
    timeRemaining: '',
    pathUsers: [],
    isFollowing: false,
    showShareModal: false,
    shareData: null, // 新增分享数据
    currentUser: null, // 当前用户信息
    hasJoined: false // 是否已参与挑战
  },

  onLoad(options) {
    const challengeId = options.id;
    const inviterId = options.inviter;
    
    // 获取当前用户信息
    this.loadCurrentUser();
    
    this.loadChallenge(challengeId);
    this.loadInviterInfo(inviterId);
    this.loadUserChain(challengeId);
    this.calculateProgress();
    this.updateTimeRemaining();
    
    // 定时更新倒计时
    this.timer = setInterval(() => {
      this.updateTimeRemaining();
    }, 60000); // 每分钟更新一次
  },

  onUnload() {
    if (this.timer) {
      clearInterval(this.timer);
    }
  },

  /**
   * 加载当前用户信息
   */
  loadCurrentUser() {
    const userInfo = getCurrentUser();
    if (userInfo) {
      this.setData({
        currentUser: userInfo
      });
    }
  },

  /**
   * 加载挑战信息
   */
  loadChallenge(challengeId) {
    const challenges = storage.get('challenges', true) || [];
    const challenge = challenges.find(c => c.id === challengeId);
    
    if (challenge) {
      this.setData({
        challenge: challenge
      });
      
      // 检查当前用户是否已参与
      if (this.data.currentUser) {
        const hasJoined = challenge.participants && 
          challenge.participants.some(p => p.id === this.data.currentUser.id);
        this.setData({
          hasJoined: hasJoined
        });
      }
    } else {
      wx.showToast({
        title: '挑战不存在',
        icon: 'none'
      });
      setTimeout(() => {
        wx.navigateBack();
      }, 1500);
    }
  },

  /**
   * 加载邀请人信息
   */
  loadInviterInfo(inviterId) {
    if (inviterId && inviterId !== '我') {
      // 使用用户管理工具获取邀请人名称
      const inviterName = getUserDisplayName(inviterId);
      this.setData({
        inviterName: inviterName
      });
    } else {
      // 默认邀请人名称
      this.setData({
        inviterName: '朋友'
      });
    }
  },

  /**
   * 加载用户链
   */
  loadUserChain(challengeId) {
    const pathUsers = getChallengeUserChain(challengeId);
    
    // 如果当前用户还没有参与，添加"你"到用户链末尾
    if (!this.data.hasJoined && this.data.currentUser) {
      pathUsers.push({
        avatar: '🎯',
        avatarUrl: this.data.currentUser.avatarUrl, // 使用当前用户的真实头像
        name: '你',
        id: 'current_user'
      });
    }
    
    this.setData({
      pathUsers: pathUsers
    });
  },

  /**
   * 计算进度
   */
  calculateProgress() {
    const challenge = this.data.challenge;
    if (!challenge) return;
    
    const progressWidth = Math.min((challenge.steps / 6) * 100, 100);
    const progressText = this.generateProgressText(challenge.steps);
    const participantsCount = challenge.participants ? challenge.participants.length : 0;
    
    this.setData({
      progressWidth: progressWidth,
      progressText: progressText,
      participantsCount: participantsCount
    });
  },

  /**
   * 生成进度文本
   */
  generateProgressText(steps) {
    const dots = '●'.repeat(steps) + '○'.repeat(6 - steps);
    return dots;
  },

  /**
   * 更新剩余时间
   */
  updateTimeRemaining() {
    const challenge = this.data.challenge;
    if (!challenge) return;
    
    const now = new Date().getTime();
    const endTime = new Date(challenge.createTime).getTime() + (7 * 24 * 60 * 60 * 1000); // 7天后
    const remaining = endTime - now;
    
    if (remaining <= 0) {
      this.setData({
        timeRemaining: '已结束'
      });
    } else {
      const days = Math.floor(remaining / (24 * 60 * 60 * 1000));
      const hours = Math.floor((remaining % (24 * 60 * 60 * 1000)) / (60 * 60 * 1000));
      this.setData({
        timeRemaining: `${days}天${hours}小时`
      });
    }
  },

  /**
   * 我就是目标
   */
  onIAmTarget() {
    if (!this.data.currentUser) {
      wx.showToast({
        title: '请先登录',
        icon: 'none'
      });
      return;
    }

    wx.showModal({
      title: '🎉 恭喜！',
      content: '你就是我们要找的目标！挑战成功！',
      showCancel: false,
      confirmText: '太棒了',
      success: () => {
        this.completeChallenge('target');
      }
    });
  },

  /**
   * 参与挑战
   */
  onJoinChallenge() {
    if (!this.data.currentUser) {
      wx.showToast({
        title: '请先登录',
        icon: 'none'
      });
      return;
    }

    if (this.data.hasJoined) {
      wx.showToast({
        title: '你已经参与了这个挑战',
        icon: 'none'
      });
      return;
    }

    // 添加参与者
    const updatedChallenge = addChallengeParticipant(this.data.challenge.id, this.data.currentUser);
    
    if (updatedChallenge) {
      // 更新本地数据
      this.setData({
        challenge: updatedChallenge,
        hasJoined: true
      });
      
      // 重新加载用户链和进度
      this.loadUserChain(this.data.challenge.id);
      this.calculateProgress();
      
      wx.showToast({
        title: '参与成功！',
        icon: 'success'
      });
    } else {
      wx.showToast({
        title: '参与失败，请重试',
        icon: 'none'
      });
    }
  },

  /**
   * 转发给可能认识的朋友
   */
  onShareToFriends() {
    this.setData({
      showShareModal: true
    });
  },

  /**
   * 隐藏分享模态框
   */
  hideShareModal() {
    this.setData({
      showShareModal: false
    });
  },

  /**
   * 处理分享事件
   */
  handleShare(e) {
    const { type, challenge } = e.detail;
    
    switch (type) {
      case 'moments':
        this.shareToMoments(challenge);
        break;
      case 'save':
        this.saveShareImage(challenge);
        break;
    }
    
    this.hideShareModal();
  },

  /**
   * 处理设置分享数据
   */
  handleSetShareData(e) {
    const { shareData } = e.detail;
    
    // 先生成分享卡片图片
    this.generateShareCard().then(imagePath => {
      // 设置分享数据，包含生成的图片
      this.setData({
        shareData: {
          ...shareData,
          imageUrl: imagePath // 添加生成的图片路径
        }
      });
      
      // 显示分享菜单
      wx.showShareMenu({
        withShareTicket: true,
        menus: ['shareAppMessage']
      });
      
      wx.showToast({
        title: '点击右上角分享',
        icon: 'none',
        duration: 2000
      });
    }).catch(error => {
      console.error('生成分享图片失败:', error);
      // 如果生成图片失败，使用默认分享数据
      this.setData({
        shareData: shareData
      });
      
      wx.showShareMenu({
        withShareTicket: true,
        menus: ['shareAppMessage']
      });
      
      wx.showToast({
        title: '点击右上角分享',
        icon: 'none',
        duration: 2000
      });
    });
  },

  /**
   * 分享到朋友圈
   */
  shareToMoments(challenge) {
    // 生成分享卡片并保存到相册
    this.generateShareCard().then(function(imagePath) {
      // 保存图片到相册
      wx.saveImageToPhotosAlbum({
        filePath: imagePath,
        success: function() {
          wx.showToast({
            title: '分享卡片已保存到相册',
            icon: 'success'
          });
        },
        fail: function() {
          wx.showToast({
            title: '保存失败，请检查权限',
            icon: 'none'
          });
        }
      });
    }).catch(function(error) {
      console.error('生成分享卡片失败:', error);
      wx.showToast({
        title: '生成分享卡片失败',
        icon: 'none'
      });
    });
  },

  /**
   * 保存分享图片
   */
  saveShareImage(challenge) {
    this.generateShareCard().then(function(imagePath) {
      wx.saveImageToPhotosAlbum({
        filePath: imagePath,
        success: function() {
          wx.showToast({
            title: '图片已保存到相册',
            icon: 'success'
          });
        },
        fail: function() {
          wx.showToast({
            title: '保存失败，请检查权限',
            icon: 'none'
          });
        }
      });
    }).catch(function(error) {
      console.error('生成分享图片失败:', error);
      wx.showToast({
        title: '生成分享图片失败',
        icon: 'none'
      });
    });
  },

  /**
   * 生成分享卡片
   */
  generateShareCard() {
    return new Promise(async (resolve, reject) => {
      try {
        const ShareCardGenerator = require('../../utils/share-card-generator.js').default;
        const generator = new ShareCardGenerator();
        const imagePath = await generator.generateShareCard(this.data.challenge);
        resolve(imagePath);
      } catch (error) {
        console.error('生成分享卡片失败:', error);
        reject(error);
      }
    });
  },

  /**
   * 完成挑战
   */
  completeChallenge(type, contact = '') {
    const challenge = this.data.challenge;
    
    // 更新挑战状态
    const challenges = storage.get('challenges', true) || [];
    const challengeIndex = challenges.findIndex(c => c.id === challenge.id);
    
    if (challengeIndex !== -1) {
      challenges[challengeIndex].steps += 1;
      challenges[challengeIndex].status = type === 'target' ? 'completed' : 'ongoing';
      challenges[challengeIndex].lastUpdate = new Date().toISOString();
      
      if (contact) {
        challenges[challengeIndex].contacts = challenges[challengeIndex].contacts || [];
        challenges[challengeIndex].contacts.push(contact);
      }
      
      storage.set('challenges', challenges);
    }
    
    // 显示成功页面
    wx.showToast({
      title: type === 'target' ? '挑战成功！' : '连接建立成功！',
      icon: 'success',
      duration: 2000
    });
    
    setTimeout(() => {
      wx.navigateBack();
    }, 2000);
  },

  /**
   * 关注挑战
   */
  onFollowChallenge() {
    const isFollowing = !this.data.isFollowing;
    
    this.setData({
      isFollowing: isFollowing
    });
    
    wx.showToast({
      title: isFollowing ? '已关注挑战' : '已取消关注',
      icon: 'success'
    });
    
    if (isFollowing) {
      // 保存关注状态
      const followedChallenges = storage.get('followedChallenges', true) || [];
      followedChallenges.push(this.data.challenge.id);
      storage.set('followedChallenges', followedChallenges);
    } else {
      // 取消关注
      const followedChallenges = storage.get('followedChallenges', true) || [];
      const index = followedChallenges.indexOf(this.data.challenge.id);
      if (index > -1) {
        followedChallenges.splice(index, 1);
        storage.set('followedChallenges', followedChallenges);
      }
    }
  },

  /**
   * 分享小程序
   */
  onShareAppMessage() {
    // 如果有动态设置的分享数据，使用它
    if (this.data.shareData) {
      const shareData = this.data.shareData;
      // 清除分享数据，避免影响后续分享
      this.setData({
        shareData: null
      });
      return shareData;
    }
    
    // 如果没有动态分享数据，使用默认数据
    const challenge = this.data.challenge;
    if (!challenge) {
      return {
        title: '浮络 - 验证浮络理论',
        path: '/pages/index/index'
      };
    }
    
    // 生成分享图片
    return new Promise(async (resolve) => {
      try {
        const imagePath = await this.generateShareCard();
        resolve({
          title: `【浮络挑战】${this.data.inviterName}邀请你帮忙连接${challenge.target}`,
          path: `/pages/challenge/challenge?id=${challenge.id}&inviter=${this.data.currentUser ? this.data.currentUser.id : '我'}`,
          imageUrl: imagePath
        });
      } catch (error) {
        console.error('生成分享图片失败:', error);
        resolve({
          title: `【浮络挑战】${this.data.inviterName}邀请你帮忙连接${challenge.target}`,
          path: `/pages/challenge/challenge?id=${challenge.id}&inviter=${this.data.currentUser ? this.data.currentUser.id : '我'}`
        });
      }
    });
  },

  /**
   * 分享到朋友圈
   */
  onShareTimeline() {
    const challenge = this.data.challenge;
    if (!challenge) {
      return {
        title: '浮络 - 发起连接挑战，验证浮络理论'
      };
    }
    
    return {
      title: `【浮络挑战】${this.data.inviterName}邀请你帮忙连接${challenge.target}`
    };
  }
});