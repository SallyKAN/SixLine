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
    timeRemaining: '',
    currentUserId: ''
  },

  onLoad(options) {
    console.log('=== 挑战页面 onLoad 开始 ===');
    console.log('挑战页面加载，参数:', options);
    console.log('当前页面路径:', getCurrentPages());
    console.log('当前时间:', new Date().toISOString());
    
    const challengeId = options.id;
    const inviterId = options.inviter;
    
    console.log('解析后的参数 - challengeId:', challengeId, 'inviterId:', inviterId);
    console.log('challengeId类型:', typeof challengeId);
    console.log('challengeId是否为空:', !challengeId);
    console.log('challengeId是否等于undefined字符串:', challengeId === 'undefined');
    
    if (!challengeId || challengeId === 'undefined') {
      console.error('挑战ID无效:', challengeId);
      console.error('当前页面栈:', getCurrentPages().map(p => p.route));
      
      wx.showModal({
        title: '链接错误',
        content: `分享链接有误，挑战ID无效: ${challengeId}。请重新获取分享链接`,
        confirmText: '返回',
        showCancel: false,
        success: () => {
          console.log('用户点击返回，当前页面栈:', getCurrentPages().map(p => p.route));
          wx.navigateBack();
        }
      });
      return;
    }
    
    this.challengeId = challengeId;
    this.inviterId = inviterId;
    
    console.log('开始初始化页面，挑战ID:', this.challengeId);
    console.log('=== 挑战页面 onLoad 结束，开始 initPage ===');
    this.initPage();
  },

  async initPage() {
    console.log('=== initPage 开始 ===');
    console.log('挑战ID:', this.challengeId);
    console.log('邀请人ID:', this.inviterId);
    
    // 设置当前用户ID
    const currentUser = app.globalData.userInfo;
    console.log('当前用户信息:', currentUser);
    if (currentUser) {
      this.setData({
        currentUserId: currentUser.id || currentUser.openid
      });
    }
    
    console.log('开始调用 loadChallengeFromCloud...');
    await this.loadChallengeFromCloud();
    console.log('loadChallengeFromCloud 完成');
    
    // 加载完挑战信息后再加载邀请人信息（依赖挑战数据）
    this.loadInviterInfo();
    this.updateProgress();
    this.updateTimeRemaining();
    
    // 定时更新倒计时
    this.timer = setInterval(() => {
      this.updateTimeRemaining();
    }, 60000);
    
    console.log('=== initPage 结束 ===');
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
    console.log('云开发是否启用:', wx.cloud ? '是' : '否');
    
    wx.showLoading({ title: '加载中...' });
    
    try {
      console.log('开始调用云函数 challenges，参数:', {
        action: 'get',
        data: { challengeId: this.challengeId }
      });
      
      const result = await wx.cloud.callFunction({
        name: 'challenges',
        data: {
          action: 'get',
          data: { challengeId: this.challengeId }
        }
      });
      
      console.log('云函数调用结果:', result);
      
      wx.hideLoading();
      
      if (result.result.success) {
        const challenge = result.result.data;
        console.log('成功获取挑战:', challenge);
        
        // 转换参与者数据格式，确保显示字段正确
        const pathUsers = (challenge.participants || []).map(participant => {
          console.log('处理参与者:', participant);
          console.log('头像URL:', participant.avatarUrl);
          console.log('昵称:', participant.nickName);
          
          const avatarUrl = participant.avatarUrl;
          
          console.log('处理头像 - 原始URL:', avatarUrl);
          
          // 直接使用原始头像URL，让WXML和错误处理来决定显示方式
          const hasAvatar = avatarUrl && avatarUrl.trim() && avatarUrl !== 'undefined';
          
          console.log('是否有头像URL:', hasAvatar);
          
          return {
            id: participant.userId,
            name: participant.nickName || participant.name || '匿名用户',
            avatar: this.getParticipantEmoji(participant), // emoji备用头像
            avatarUrl: hasAvatar ? avatarUrl.trim() : null, // 确保trim在JS中处理，WXML只判断null
            isCreator: participant.isCreator
          };
        });
        
        console.log('参与者原始数据:', challenge.participants);
        console.log('转换后的路径用户:', pathUsers);
        
        this.setData({
          challenge: challenge,
          hasJoined: challenge.hasJoined,
          pathUsers: pathUsers,
          loading: false
        });
      } else {
        throw new Error(result.result.error);
      }
    } catch (error) {
      wx.hideLoading();
      console.error('获取挑战失败:', error);
      console.error('错误详情:', {
        message: error.message,
        stack: error.stack,
        challengeId: this.challengeId
      });
      
      wx.showModal({
        title: '加载失败',
        content: `挑战信息加载失败，挑战ID: ${this.challengeId}。请检查网络连接后重试`,
        confirmText: '重试',
        cancelText: '返回',
        success: (res) => {
          console.log('用户选择:', res.confirm ? '重试' : '返回');
          if (res.confirm) {
            this.loadChallengeFromCloud();
          } else {
            console.log('用户选择返回，当前页面栈:', getCurrentPages().map(p => p.route));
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
    const challenge = this.data.challenge;
    if (!challenge) {
      this.setData({
        inviterName: '朋友'
      });
      return;
    }

    // 如果有创建者信息，使用创建者名字
    if (challenge.creatorInfo && challenge.creatorInfo.nickName) {
      this.setData({
        inviterName: challenge.creatorInfo.nickName
      });
    } else if (challenge.participants && challenge.participants.length > 0) {
      // 使用第一个参与者（通常是创建者）的名字
      const creator = challenge.participants.find(p => p.isCreator) || challenge.participants[0];
      this.setData({
        inviterName: creator.nickName || creator.name || '朋友'
      });
    } else {
      // 如果inviterId不是'我'，尝试根据ID获取名字
      const inviterId = this.inviterId;
      if (inviterId && inviterId !== '我') {
        // 可以在这里调用用户云函数获取邀请人信息
        this.loadInviterFromCloud(inviterId);
      } else {
        this.setData({
          inviterName: '朋友'
        });
      }
    }
  },

  /**
   * 从云端获取邀请人信息
   */
  async loadInviterFromCloud(inviterId) {
    try {
      // 这里可以调用users云函数获取邀请人信息
      // 暂时使用简化逻辑
      this.setData({
        inviterName: '朋友'
      });
    } catch (error) {
      console.error('获取邀请人信息失败:', error);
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

    // 先检查用户是否有完整信息
    const currentUser = app.globalData.userInfo;
    if (!currentUser || !currentUser.nickName || !currentUser.avatarUrl) {
      wx.showModal({
        title: '完善信息',
        content: '参与挑战前需要设置头像和昵称，是否前往个人中心设置？',
        confirmText: '去设置',
        cancelText: '取消',
        success: (res) => {
          if (res.confirm) {
            wx.switchTab({
              url: '/pages/profile/profile'
            });
          }
        }
      });
      return;
    }

    wx.showLoading({ title: '参与中...' });

    try {
      // 先确保用户信息在云端
      await this.ensureUserRegistered(currentUser);
      
      // 然后参与挑战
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
        
        // 立即重新加载挑战信息以更新参与路径
        setTimeout(async () => {
          await this.loadChallengeFromCloud();
          this.updateProgress();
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
   * 确保用户已注册到云端
   */
  async ensureUserRegistered(userInfo) {
    try {
      console.log('确保用户信息已注册到云端:', userInfo);
      
      const result = await wx.cloud.callFunction({
        name: 'users',
        data: {
          action: 'register',
          data: {
            nickName: userInfo.nickName,
            avatarUrl: userInfo.avatarUrl
          }
        }
      });
      
      if (result.result.success) {
        console.log('用户信息云端注册成功');
      } else {
        console.warn('用户信息云端注册失败:', result.result.error);
      }
    } catch (error) {
      console.error('用户信息云端注册错误:', error);
      // 不阻止参与流程，继续执行
    }
  },

  /**
   * 我就是目标 - 开始身份验证流程
   */
  async onIAmTarget() {
    const challenge = this.data.challenge;
    if (!challenge) return;

    // 显示身份验证说明
    wx.showModal({
      title: '🎯 身份确认',
      content: `你认为自己是"${challenge.target}"吗？\n\n请在下一步提供相关信息来证明你的身份，这将帮助发起者确认你确实是他们要找的人。`,
      confirmText: '开始验证',
      cancelText: '我再想想',
      success: (res) => {
        if (res.confirm) {
          this.startTargetVerification();
        }
      }
    });
  },

  /**
   * 开始目标身份验证流程
   */
  startTargetVerification() {
    wx.navigateTo({
      url: `/pages/target-verification/target-verification?challengeId=${this.challengeId}`
    });
  },

  /**
   * 显示连接确认选项
   */
  showConnectionOptions() {
    const challenge = this.data.challenge;
    if (!challenge || !challenge.participants) return;
    
    // 找到创建者
    const creator = challenge.participants.find(p => p.isCreator);
    if (!creator) return;
    
    wx.showModal({
      title: '建立连接',
      content: `${creator.nickName}想要与你建立联系，是否愿意交换联系方式？`,
      confirmText: '愿意',
      cancelText: '不了',
      success: (res) => {
        if (res.confirm) {
          this.navigateToConnectionConfirm(creator.userId);
        } else {
          wx.navigateBack();
        }
      }
    });
  },

  /**
   * 导航到连接确认页面
   */
  navigateToConnectionConfirm(targetUserId) {
    wx.navigateTo({
      url: `/pages/connection-confirm/connection-confirm?challengeId=${this.challengeId}&targetId=${targetUserId}&type=target_response`
    });
  },

  /**
   * 请求连接某个参与者
   */
  async onRequestConnection(e) {
    const { userId, nickName } = e.currentTarget.dataset;
    
    wx.showModal({
      title: '发起连接',
      content: `是否要向${nickName}发起连接请求？`,
      confirmText: '发起',
      cancelText: '取消',
      success: (res) => {
        if (res.confirm) {
          wx.navigateTo({
            url: `/pages/connection-confirm/connection-confirm?challengeId=${this.challengeId}&targetId=${userId}&type=request&targetName=${nickName}`
          });
        }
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
   * 获取参与者emoji头像
   */
  getParticipantEmoji(participant) {
    if (participant.isCreator) {
      return '👑'; // 创建者用王冠
    }
    
    // 根据参与顺序或其他特征选择不同emoji
    const emojiList = ['👤', '👥', '🙋‍♂️', '🙋‍♀️', '👨‍💼', '👩‍💼'];
    const hash = (participant.userId || '').length % emojiList.length;
    return emojiList[hash];
  },


  /**
   * 头像加载成功处理
   */
  onAvatarLoadSuccess(e) {
    const index = e.currentTarget.dataset.index;
    console.log('头像加载成功，索引:', index);
  },

  /**
   * 头像加载错误处理
   */
  onAvatarLoadError(e) {
    const index = e.currentTarget.dataset.index;
    console.error('头像加载失败，索引:', index, '错误:', e.detail);
    
    // 将对应用户的头像URL设为空，这样会显示emoji备用头像
    const pathUsers = [...this.data.pathUsers]; // 创建副本
    if (pathUsers[index]) {
      console.log('头像加载失败，切换到emoji显示:', pathUsers[index].name, '原URL:', pathUsers[index].avatarUrl);
      pathUsers[index].avatarUrl = ''; // 清空URL
      this.setData({
        pathUsers: pathUsers
      });
      console.log('已切换到emoji显示');
    }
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
   * 处理设置分享数据
   */
  handleSetShareData(e) {
    const { shareData } = e.detail;
    
    // 设置分享数据
    this.setData({
      shareData: shareData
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

    return {
      title: `【浮络挑战】${this.data.inviterName}邀请你帮忙连接${challenge.target}`,
      path: `/pages/challenge/challenge?id=${challenge.challengeId}&inviter=我`
    };
  }
});
