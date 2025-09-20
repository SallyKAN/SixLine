// app.js
import { initMockData } from './utils/mock-data.js';
import { generateRandomUser, setCurrentUser } from './utils/user-manager.js';
import storage from './services/utils/storage.js';

App({
  onLaunch() {
    // 展示本地存储能力
    const logs = wx.getStorageSync('logs') || []
    logs.unshift(Date.now())
    wx.setStorageSync('logs', logs)

    // 初始化模拟数据
    initMockData();

    // 初始化用户信息
    this.initUserInfo();

    // 登录
    wx.login({
      success: res => {
        // 发送 res.code 到后台换取 openId, sessionKey, unionId
        console.log('微信登录成功:', res.code);
      }
    })
  },

  /**
   * 初始化用户信息
   */
  initUserInfo() {
    // 检查是否已有用户信息
    let userInfo = storage.get('userInfo', true);
    
    if (!userInfo) {
      // 生成基础用户信息（不包含微信头像和昵称）
      userInfo = {
        id: 'USER_' + Date.now() + '_' + Math.floor(Math.random() * 1000),
        createTime: Date.now(),
        hasWechatAuth: false // 标记是否已授权微信信息
      };
      setCurrentUser(userInfo);
    } else {
      // 确保用户ID存在
      if (userInfo.id) {
        storage.set('userId', userInfo.id, true);
      }
      // 检查是否有微信授权信息
      if (!userInfo.hasWechatAuth && (!userInfo.avatarUrl || !userInfo.nickName)) {
        userInfo.hasWechatAuth = false;
      }
    }
    
    this.globalData.userInfo = userInfo;
  },

  /**
   * 获取当前用户信息
   */
  getUserInfo() {
    return this.globalData.userInfo || storage.get('userInfo', true);
  },

  /**
   * 更新用户信息
   */
  updateUserInfo(userInfo) {
    this.globalData.userInfo = userInfo;
    setCurrentUser(userInfo);
  },

  globalData: {
    userInfo: null
  }
})
