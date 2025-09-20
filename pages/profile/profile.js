// pages/profile/profile.js
import storage from '../../services/utils/storage.js';
import { getCurrentUser, setCurrentUser } from '../../utils/user-manager.js';
import userService from '../../services/api/user.js';

const app = getApp();

Page({
  data: {
    userInfo: {}, // 初始化为空对象而不是null
    hasUserInfo: false,
    canIUseGetUserProfile: false,
    isAuthorizing: false,
    showAuthModal: false,
    canConfirmAuth: false,
    tempNickName: '',
    isDevEnvironment: false, // 添加环境标识
    challengeStats: {
      totalChallenges: 0,
      completedChallenges: 0,
      connectionValue: 0, // 人脉值
      successRate: 0
    }
  },

  onLoad() {
    // 设置环境标识
    this.setData({
      isDevEnvironment: this.isDevEnvironment()
    });
    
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
      // 没有用户信息，显示授权提示，但确保userInfo至少是空对象
      this.setData({
        userInfo: {}, // 确保userInfo不为null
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
    console.log('=== 头像选择开始 ===');
    console.log('个人中心-选择头像事件:', e);
    
    // 如果是开发环境的tap事件（没有detail.avatarUrl）
    if (!e || !e.detail || !e.detail.avatarUrl) {
      console.log('开发环境：直接使用默认头像方案');
      this.setDevAvatar();
      return;
    }
    
    // 生产环境：处理真实的头像选择
    const { avatarUrl } = e.detail;
    console.log('生产环境：成功获取头像URL:', avatarUrl);
    
    // 验证头像URL是否可用
    this.validateAndSetAvatar(avatarUrl);
  },

  /**
   * 设置开发环境头像
   */
  setDevAvatar() {
    console.log('开发环境：直接使用简单头像方案');
    // 在开发环境中直接跳过复杂的canvas操作，使用最简单的方案
    this.setSimpleDevAvatar();
  },

  /**
   * 设置简单的开发环境头像
   */
  setSimpleDevAvatar() {
    console.log('使用最简单的开发环境头像方案');
    
    // 使用base64编码的简单头像，确保在开发环境中可用
    const simpleAvatarUrl = 'data:image/svg+xml;base64,PHN2ZyB3aWR0aD0iMTAwIiBoZWlnaHQ9IjEwMCIgeG1sbnM9Imh0dHA6Ly93d3cudzMub3JnLzIwMDAvc3ZnIj4KICA8ZGVmcz4KICAgIDxsaW5lYXJHcmFkaWVudCBpZD0iZ3JhZGllbnQiIHgxPSIwJSIgeTE9IjAlIiB4Mj0iMTAwJSIgeTI9IjEwMCUiPgogICAgICA8c3RvcCBvZmZzZXQ9IjAlIiBzdHlsZT0ic3RvcC1jb2xvcjojNDI4NWY0O3N0b3Atb3BhY2l0eToxIiAvPgogICAgICA8c3RvcCBvZmZzZXQ9IjEwMCUiIHN0eWxlPSJzdG9wLWNvbG9yOiMzNGE4NTM7c3RvcC1vcGFjaXR5OjEiIC8+CiAgICA8L2xpbmVhckdyYWRpZW50PgogIDwvZGVmcz4KICA8Y2lyY2xlIGN4PSI1MCIgY3k9IjUwIiByPSI1MCIgZmlsbD0idXJsKCNncmFkaWVudCkiLz4KICA8dGV4dCB4PSI1MCIgeT0iNjUiIGZvbnQtZmFtaWx5PSJBcmlhbCIgZm9udC1zaXplPSIzNiIgZmlsbD0id2hpdGUiIHRleHQtYW5jaG9yPSJtaWRkbGUiPvCfkaTwn5GkPC90ZXh0Pgo8L3N2Zz4K';
    
    const currentUserInfo = this.data.userInfo || {};
    const userInfo = { 
      ...currentUserInfo, 
      avatarUrl: simpleAvatarUrl,
      isDevAvatar: true,
      isSimpleAvatar: true
    };
    
    this.setData({
      userInfo
    });
    
    wx.showToast({
      title: '已设置开发环境头像',
      icon: 'success',
      duration: 1500
    });
    
    this.checkCanConfirm();
  },

  /**
   * 验证并设置头像
   */
  validateAndSetAvatar(avatarUrl) {
    // 先尝试设置头像
    const currentUserInfo = this.data.userInfo || {};
    const userInfo = { ...currentUserInfo, avatarUrl };
    
    this.setData({
      userInfo
    });
    
    // 如果是开发环境，直接跳过验证
    if (this.isDevEnvironment()) {
      console.log('开发环境：跳过头像验证');
      wx.showToast({
        title: '头像设置成功（开发环境）',
        icon: 'success',
        duration: 1000
      });
      this.checkCanConfirm();
      return;
    }
    
    // 生产环境才进行验证
    wx.getImageInfo({
      src: avatarUrl,
      success: (res) => {
        console.log('头像验证成功:', res);
        wx.showToast({
          title: '头像设置成功',
          icon: 'success',
          duration: 1000
        });
        this.checkCanConfirm();
      },
      fail: (err) => {
        console.error('头像验证失败:', err);
        this.handleAvatarError('头像文件无法访问');
      }
    });
  },

  /**
   * 检查是否为开发环境
   */
  isDevEnvironment() {
    try {
      const systemInfo = wx.getSystemInfoSync();
      console.log('系统信息:', systemInfo);
      const isDevtools = systemInfo.platform === 'devtools';
      console.log('是否为开发环境:', isDevtools);
      return isDevtools;
    } catch (error) {
      console.error('获取系统信息失败:', error);
      // 如果无法获取系统信息，默认认为是开发环境（安全起见）
      return true;
    }
  },

  /**
   * 处理开发环境头像设置
   */
  handleDevEnvironmentAvatar() {
    console.log('检测到开发环境，使用备选头像方案');
    
    wx.showModal({
      title: '开发环境提示',
      content: '检测到您在开发环境中，头像选择功能可能不稳定。是否使用默认头像继续？',
      confirmText: '使用默认头像',
      cancelText: '重新选择',
      success: (res) => {
        if (res.confirm) {
          // 使用一个简单的默认头像（蓝色圆形背景+用户图标）
          const defaultAvatarUrl = 'data:image/svg+xml;base64,PHN2ZyB3aWR0aD0iMTAwIiBoZWlnaHQ9IjEwMCIgeG1sbnM9Imh0dHA6Ly93d3cudzMub3JnLzIwMDAvc3ZnIj4KICA8Y2lyY2xlIGN4PSI1MCIgY3k9IjUwIiByPSI1MCIgZmlsbD0iIzQyODVmNCIvPgogIDx0ZXh0IHg9IjUwIiB5PSI2NSIgZm9udC1mYW1pbHk9IkFyaWFsIiBmb250LXNpemU9IjM2IiBmaWxsPSJ3aGl0ZSIgdGV4dC1hbmNob3I9Im1pZGRsZSI+8J+RpDwvdGV4dD4KPC9zdmc+';
          
          const currentUserInfo = this.data.userInfo || {};
          const userInfo = { 
            ...currentUserInfo, 
            avatarUrl: defaultAvatarUrl,
            isDefaultAvatar: true // 标记为默认头像
          };
          
          this.setData({
            userInfo
          });
          
          wx.showToast({
            title: '已设置默认头像',
            icon: 'success',
            duration: 1500
          });
          
          this.checkCanConfirm();
        } else {
          // 用户选择重新选择，清除当前头像
          const currentUserInfo = this.data.userInfo || {};
          const userInfo = { ...currentUserInfo };
          delete userInfo.avatarUrl;
          delete userInfo.isDefaultAvatar;
          
          this.setData({
            userInfo
          });
        }
      }
    });
  },

  /**
   * 处理头像错误
   */
  handleAvatarError(errorMsg) {
    console.error('头像设置错误:', errorMsg);
    
    // 清除可能设置的错误头像
    const currentUserInfo = this.data.userInfo || {};
    const userInfo = { ...currentUserInfo };
    delete userInfo.avatarUrl;
    delete userInfo.isDefaultAvatar;
    
    this.setData({
      userInfo
    });
    
    if (this.isDevEnvironment()) {
      wx.showModal({
        title: '开发环境问题',
        content: `头像选择遇到问题：${errorMsg}。这通常是开发环境的限制，在真机上应该正常工作。是否使用默认头像？`,
        confirmText: '使用默认头像',
        cancelText: '稍后重试',
        success: (res) => {
          if (res.confirm) {
            this.handleDevEnvironmentAvatar();
          }
        }
      });
    } else {
      wx.showToast({
        title: '头像选择失败，请重试',
        icon: 'none',
        duration: 2000
      });
    }
  },

  /**
   * 头像加载错误处理
   */
  onAvatarLoadError(e) {
    console.error('头像加载失败:', e);
    
    // 清除错误的头像URL
    const currentUserInfo = this.data.userInfo || {};
    const userInfo = { ...currentUserInfo };
    delete userInfo.avatarUrl;
    delete userInfo.isDefaultAvatar;
    
    this.setData({
      userInfo
    });
    
    wx.showToast({
      title: '头像加载失败',
      icon: 'none',
      duration: 2000
    });
  },

  /**
   * 昵称输入
   */
  onNicknameInput(e) {
    if (!e || !e.detail) {
      console.error('昵称输入事件对象无效');
      return;
    }
    
    const nickName = e.detail.value || '';
    this.setData({
      tempNickName: nickName
    });
    
    // 实时检查是否可以确认
    this.checkCanConfirm();
  },

  /**
   * 昵称输入完成
   */
  onNicknameBlur(e) {
    if (!e || !e.detail) {
      console.error('昵称输入完成事件对象无效');
      return;
    }
    
    const nickName = e.detail.value ? e.detail.value.trim() : '';
    const currentUserInfo = this.data.userInfo || {};
    const userInfo = { ...currentUserInfo, nickName };
    
    this.setData({
      userInfo,
      tempNickName: nickName
    });
    
    console.log('昵称设置为:', nickName);
    this.checkCanConfirm();
  },

  /**
   * 检查是否可以确认
   */
  checkCanConfirm() {
    const data = this.data || {};
    const userInfo = data.userInfo || {};
    const tempNickName = data.tempNickName || '';
    
    const hasAvatar = userInfo && userInfo.avatarUrl && userInfo.avatarUrl.trim();
    const hasNickname = (userInfo && userInfo.nickName && userInfo.nickName.trim()) || (tempNickName && tempNickName.trim());
    
    console.log('检查确认条件:', {
      hasAvatar: !!hasAvatar,
      hasNickname: !!hasNickname,
      avatarUrl: userInfo ? userInfo.avatarUrl : 'userInfo为空',
      nickName: userInfo ? userInfo.nickName : 'userInfo为空',
      tempNickName,
      userInfoExists: !!userInfo
    });
    
    const canConfirm = !!hasAvatar && !!hasNickname;
    
    this.setData({
      canConfirmAuth: canConfirm
    });
  },

  /**
   * 确认授权
   */
  confirmAuth() {
    console.log('开始确认授权');
    const { userInfo = {}, tempNickName } = this.data;
    
    if (this.data.isAuthorizing) {
      console.log('正在授权中，跳过重复请求');
      return;
    }

    this.setData({
      isAuthorizing: true
    });

    try {
      // 确保使用最新的昵称
      const finalNickName = (tempNickName && tempNickName.trim()) || (userInfo.nickName && userInfo.nickName.trim());
      
      console.log('授权信息检查:', {
        avatarUrl: userInfo.avatarUrl,
        finalNickName,
        tempNickName,
        originalNickName: userInfo.nickName
      });
      
      if (!userInfo.avatarUrl || !finalNickName) {
        console.error('授权信息不完整');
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
        console.log('生成新用户ID');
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

      console.log('保存用户信息:', updatedUserInfo);

      // 保存用户信息
      setCurrentUser(updatedUserInfo);
      app.updateUserInfo(updatedUserInfo);

      this.setData({
        userInfo: updatedUserInfo,
        hasUserInfo: true,
        showAuthModal: false,
        isAuthorizing: false,
        tempNickName: '' // 清空临时昵称
      });

      wx.showToast({
        title: '设置成功',
        icon: 'success',
        duration: 2000
      });

      console.log('授权完成，用户信息已保存');

      // 刷新统计数据
      this.loadChallengeStats();
      
    } catch (error) {
      console.error('授权过程出错:', error);
      wx.showToast({
        title: '设置失败，请重试',
        icon: 'none'
      });
      this.setData({
        isAuthorizing: false
      });
    }
  },

  /**
   * 重新授权
   */
  reauthorize() {
    this.showAuthModal();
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
