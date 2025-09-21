// 使用云开发的挑战页面
const app = getApp();

Page({
  data: {
    challenge: null,
    inviterName: '',
    pathUsers: [],
    hasJoined: false,
    loading: true,
    progressWidth: 0,
    progressText: '',
    participantsCount: 0,
    timeRemaining: ''
  },

  onLoad(options) {
    console.log('挑战页面加载，参数:', options);
    
    const challengeId = options.id;
    const inviterId = options.inviter;
    
    console.log('解析后的参数 - challengeId:', challengeId, 'inviterId:', inviterId);
    
    if (!challengeId || challengeId === 'undefined') {
      console.error('挑战ID无效:', challengeId);
      wx.showModal({
        title: '链接错误',
        content: '分享链接有误，请重新获取分享链接',
        confirmText: '返回',
        showCancel: false,
        success: () => {
          wx.navigateBack();
        }
      });
      return;
    }
    
    this.challengeId = challengeId;
    this.inviterId = inviterId;
    
    this.initPage();
  },

  async initPage() {
    await this.loadChallengeFromCloud();
    this.loadInviterInfo();
    this.updateProgress();
    this.updateTimeRemaining();
    
    // 定时更新倒计时
    this.timer = setInterval(() => {
      this.updateTimeRemaining();
    }, 60000);
  },

  onUnload() {
    if (this.timer) {
      clearInterval(this.timer);
    }
  },

  /**
   * 使用云函数加载挑战信息
   */
  async loadChallengeFromCloud() {
    console.log('使用云函数加载挑战:', this.challengeId);
    
    wx.showLoading({ title: '加载中...' });
    
    try {
      const result = await wx.cloud.callFunction({
        name: 'challenges',
        data: {
          action: 'get',
          data: { challengeId: this.challengeId }
        }
      });
      
      wx.hideLoading();
      
      if (result.result.success) {
        const challenge = result.result.data;
        console.log('成功获取挑战:', challenge);
        
        this.setData({
          challenge: challenge,
          hasJoined: challenge.hasJoined,
          pathUsers: challenge.participants || [],
          loading: false
        });
      } else {
        throw new Error(result.result.error);
      }
    } catch (error) {
      wx.hideLoading();
      console.error('获取挑战失败:', error);
      
      wx.showModal({
        title: '加载失败',
        content: '挑战信息加载失败，请检查网络连接后重试',
        confirmText: '重试',
        cancelText: '返回',
        success: (res) => {
          if (res.confirm) {
            this.loadChallengeFromCloud();
          } else {
            wx.navigateBack();
          }
        }
      });
    }
  },

  /**
   * 加载邀请人信息
   */
  loadInviterInfo() {
    const inviterId = this.inviterId;
    if (inviterId && inviterId !== '我') {
      this.setData({
        inviterName: '朋友'  // 简化处理
      });
    } else {
      this.setData({
        inviterName: '朋友'
      });
    }
  },

  /**
   * 参与挑战
   */
  async onJoinChallenge() {
    if (this.data.hasJoined) {
      wx.showToast({ title: '已经参与过了', icon: 'none' });
      return;
    }

    wx.showLoading({ title: '参与中...' });

    try {
      const result = await wx.cloud.callFunction({
        name: 'challenges',
        data: {
          action: 'join',
          data: {
            challengeId: this.challengeId,
            inviterId: this.inviterId
          }
        }
      });

      wx.hideLoading();

      if (result.result.success) {
        wx.showToast({ title: '参与成功！', icon: 'success' });
        
        // 重新加载挑战信息
        setTimeout(() => {
          this.loadChallengeFromCloud();
        }, 1500);
      } else {
        wx.showToast({ 
          title: result.result.error || '参与失败', 
          icon: 'none' 
        });
      }
    } catch (error) {
      wx.hideLoading();
      console.error('参与挑战失败:', error);
      wx.showToast({ title: '网络错误，请重试', icon: 'none' });
    }
  },

  /**
   * 我就是目标
   */
  onIAmTarget() {
    wx.showModal({
      title: '🎉 恭喜！',
      content: '你就是我们要找的目标！挑战成功！',
      showCancel: false,
      confirmText: '太棒了',
      success: () => {
        wx.showToast({ title: '挑战完成！', icon: 'success' });
        setTimeout(() => {
          wx.navigateBack();
        }, 2000);
      }
    });
  },

  /**
   * 转发给可能认识的朋友
   */
  onShareToFriends() {
    wx.showShareMenu({
      withShareTicket: true,
      menus: ['shareAppMessage']
    });
    
    wx.showToast({
      title: '点击右上角分享',
      icon: 'none'
    });
  },

  /**
   * 关注挑战
   */
  onFollowChallenge() {
    wx.showToast({
      title: '关注功能开发中',
      icon: 'none'
    });
  },

  /**
   * 更新进度显示
   */
  updateProgress() {
    const challenge = this.data.challenge;
    if (!challenge) return;

    const steps = challenge.participants ? challenge.participants.length - 1 : 0;
    const progressWidth = Math.min((steps / 6) * 100, 100);
    const progressText = '●'.repeat(steps) + '○'.repeat(6 - steps);

    this.setData({
      progressWidth: progressWidth,
      progressText: progressText,
      participantsCount: challenge.participants ? challenge.participants.length : 0
    });
  },

  /**
   * 更新剩余时间
   */
  updateTimeRemaining() {
    const challenge = this.data.challenge;
    if (!challenge) return;
    
    const now = new Date().getTime();
    const endTime = new Date(challenge.createTime).getTime() + (7 * 24 * 60 * 60 * 1000);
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
   * 分享小程序
   */
  onShareAppMessage() {
    const challenge = this.data.challenge;
    if (!challenge) {
      return {
        title: '浮络 - 验证浮络理论',
        path: '/pages/index/index'
      };
    }

    return {
      title: `【浮络挑战】${this.data.inviterName}邀请你帮忙连接${challenge.target}`,
      path: `/pages/challenge/challenge?id=${challenge.challengeId}&inviter=我`
    };
  }
});
