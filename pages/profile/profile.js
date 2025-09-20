// pages/profile/profile.js
import storage from '../../services/utils/storage.js';
import { getCurrentUser, setCurrentUser } from '../../utils/user-manager.js';
import userService from '../../services/api/user.js';

const app = getApp();

Page({
  data: {
    userInfo: null,
    hasUserInfo: false,
    canIUseGetUserProfile: false,
    isAuthorizing: false,
    showAuthModal: false,
    canConfirmAuth: false,
    tempNickName: '',
    challengeStats: {
      totalChallenges: 0,
      completedChallenges: 0,
      connectionValue: 0, // 人脉值
      successRate: 0
    }
  },

  onLoad() {
    this.initUserInfo();
    this.loadChallengeStats();
  },

  onShow() {
    // 更新tabBar状态
    if (typeof this.getTabBar === 'function' && this.getTabBar()) {
      this.getTabBar().setData({
        selected: 2 // 假设用户主页是第3个tab
      });
    }
    
    // 刷新用户信息和统计数据
    this.initUserInfo();
    this.loadChallengeStats();
  },

  /**
   * 初始化用户信息
   */
  initUserInfo() {
    // 检查是否支持 getUserProfile
    if (wx.getUserProfile) {
      this.setData({
        canIUseGetUserProfile: true
      });
    }

    // 获取存储的用户信息
    const savedUserInfo = getCurrentUser();
    const appUserInfo = app.getUserInfo();
    
    if (savedUserInfo && savedUserInfo.avatarUrl && savedUserInfo.nickName) {
      // 有完整的微信用户信息
      this.setData({
        userInfo: savedUserInfo,
        hasUserInfo: true
      });
    } else if (appUserInfo && appUserInfo.avatarUrl && appUserInfo.nickName) {
      // 从app获取用户信息
      this.setData({
        userInfo: appUserInfo,
        hasUserInfo: true
      });
    } else {
      // 没有用户信息，显示授权提示
      this.setData({
        hasUserInfo: false,
        showAuthModal: true
      });
    }
  },

  /**
   * 加载挑战统计数据
   */
  loadChallengeStats() {
    const challenges = storage.get('challenges', true) || [];
    const currentUser = getCurrentUser();
    
    if (!currentUser) {
      return;
    }

    // 计算用户相关的挑战统计
    const userChallenges = challenges.filter(challenge => 
      challenge.createdBy === currentUser.id
    );

    const completedChallenges = userChallenges.filter(challenge => 
      challenge.status === 'completed'
    );

    // 计算人脉值（成功连接的次数）
    let connectionValue = 0;
    userChallenges.forEach(challenge => {
      if (challenge.status === 'completed' && challenge.steps) {
        connectionValue += challenge.steps.length;
      }
    });

    const successRate = userChallenges.length > 0 ? 
      Math.round((completedChallenges.length / userChallenges.length) * 100) : 0;

    this.setData({
      challengeStats: {
        totalChallenges: userChallenges.length,
        completedChallenges: completedChallenges.length,
        connectionValue: connectionValue,
        successRate: successRate
      }
    });
  },

  /**
   * 显示授权模态框
   */
  showAuthModal() {
    this.setData({
      showAuthModal: true
    });
  },

  /**
   * 隐藏授权模态框
   */
  hideAuthModal() {
    this.setData({
      showAuthModal: false
    });
  },

  /**
   * 选择头像
   */
  onChooseAvatar(e) {
    console.log('个人中心-选择头像事件:', e);
    if (!e.detail || !e.detail.avatarUrl) {
      console.error('头像选择失败，没有获取到avatarUrl');
      wx.showToast({
        title: '头像选择失败',
        icon: 'none'
      });
      return;
    }
    
    const { avatarUrl } = e.detail;
    const currentUserInfo = this.data.userInfo || {};
    const userInfo = { ...currentUserInfo, avatarUrl };
    
    this.setData({
      userInfo
    });
    this.checkCanConfirm();
  },

  /**
   * 昵称输入
   */
  onNicknameInput(e) {
    const nickName = e.detail.value;
    this.setData({
      tempNickName: nickName
    });
  },

  /**
   * 昵称输入完成
   */
  onNicknameBlur(e) {
    const nickName = e.detail.value.trim();
    const userInfo = { ...this.data.userInfo, nickName };
    this.setData({
      userInfo,
      tempNickName: nickName
    });
    this.checkCanConfirm();
  },

  /**
   * 检查是否可以确认
   */
  checkCanConfirm() {
    const { userInfo, tempNickName } = this.data;
    const hasAvatar = userInfo.avatarUrl && userInfo.avatarUrl.trim();
    const hasNickname = (userInfo.nickName && userInfo.nickName.trim()) || (tempNickName && tempNickName.trim());
    
    this.setData({
      canConfirmAuth: hasAvatar && hasNickname
    });
  },

  /**
   * 确认授权
   */
  confirmAuth() {
    const { userInfo, tempNickName } = this.data;
    
    if (this.data.isAuthorizing) {
      return;
    }

    this.setData({
      isAuthorizing: true
    });

    // 确保使用最新的昵称
    const finalNickName = tempNickName || userInfo.nickName;
    
    if (!userInfo.avatarUrl || !finalNickName) {
      wx.showToast({
        title: '请完善头像和昵称',
        icon: 'none'
      });
      this.setData({
        isAuthorizing: false
      });
      return;
    }

    // 获取或生成用户ID
    let currentUser = getCurrentUser();
    if (!currentUser || !currentUser.id) {
      currentUser = {
        id: 'USER_' + Date.now() + '_' + Math.floor(Math.random() * 1000),
        createTime: Date.now()
      };
    }

    // 更新用户信息
    const updatedUserInfo = {
      ...currentUser,
      avatarUrl: userInfo.avatarUrl,
      nickName: finalNickName,
      hasWechatAuth: true,
      lastUpdateTime: Date.now()
    };

    // 保存用户信息
    setCurrentUser(updatedUserInfo);
    app.updateUserInfo(updatedUserInfo);

    this.setData({
      userInfo: updatedUserInfo,
      hasUserInfo: true,
      showAuthModal: false,
      isAuthorizing: false
    });

    wx.showToast({
      title: '设置成功',
      icon: 'success',
      duration: 2000
    });

    // 刷新统计数据
    this.loadChallengeStats();
  },

  /**
   * 重新授权
   */
  reauthorize() {
    this.getUserProfile();
  },

  /**
   * 查看我的挑战
   */
  viewMyChallenges() {
    wx.switchTab({
      url: '/pages/challenges/challenges'
    });
  },

  /**
   * 创建新挑战
   */
  createNewChallenge() {
    if (!this.data.hasUserInfo) {
      this.showAuthModal();
      return;
    }
    
    wx.switchTab({
      url: '/pages/index/index'
    });
  },

  /**
   * 分享小程序
   */
  onShareAppMessage() {
    const userInfo = this.data.userInfo;
    const shareTitle = userInfo ? 
      `${userInfo.nickName}邀请你一起玩浮络` : 
      '浮络 - 用社交GPS直达你想认识的人';

    return {
      title: shareTitle,
      path: '/pages/index/index',
      imageUrl: userInfo && userInfo.avatarUrl ? userInfo.avatarUrl : ''
    };
  },

  /**
   * 分享到朋友圈
   */
  onShareTimeline() {
    const userInfo = this.data.userInfo;
    return {
      title: userInfo ? 
        `${userInfo.nickName}在浮络上探索人脉连接` : 
        '浮络 - 用社交GPS直达你想认识的人'
    };
  }
});
