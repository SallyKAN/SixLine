// pages/test/test.js
import { getCurrentUser, generateRandomUser, setCurrentUser } from '../../utils/user-manager.js';
import { createNewChallenge, getChallengeUserChain } from '../../utils/mock-data.js';

Page({
  data: {
    currentUser: null,
    testChallenge: null,
    userChain: []
  },

  onLoad() {
    this.loadCurrentUser();
  },

  /**
   * 加载当前用户信息
   */
  loadCurrentUser() {
    const userInfo = getCurrentUser();
    this.setData({
      currentUser: userInfo
    });
  },

  /**
   * 生成新用户
   */
  onGenerateNewUser() {
    const newUser = generateRandomUser();
    setCurrentUser(newUser);
    this.setData({
      currentUser: newUser
    });
    
    wx.showToast({
      title: '新用户生成成功',
      icon: 'success'
    });
  },

  /**
   * 创建测试挑战
   */
  onCreateTestChallenge() {
    if (!this.data.currentUser) {
      wx.showToast({
        title: '请先生成用户',
        icon: 'none'
      });
      return;
    }

    const challenge = createNewChallenge(
      '测试目标',
      '这是一个测试挑战',
      ['测试'],
      { level: 'easy', text: '简单', stars: 1, description: '测试用' }
    );

    this.setData({
      testChallenge: challenge
    });

    wx.showToast({
      title: '测试挑战创建成功',
      icon: 'success'
    });
  },

  /**
   * 查看用户链
   */
  onViewUserChain() {
    if (!this.data.testChallenge) {
      wx.showToast({
        title: '请先创建测试挑战',
        icon: 'none'
      });
      return;
    }

    const userChain = getChallengeUserChain(this.data.testChallenge.id);
    this.setData({
      userChain: userChain
    });
  },

  /**
   * 分享测试挑战
   */
  onShareTestChallenge() {
    if (!this.data.testChallenge) {
      wx.showToast({
        title: '请先创建测试挑战',
        icon: 'none'
      });
      return;
    }

    const inviterId = this.data.currentUser ? this.data.currentUser.id : '我';
    const sharePath = `/pages/challenge/challenge?id=${this.data.testChallenge.id}&inviter=${inviterId}`;
    
    wx.showModal({
      title: '分享路径',
      content: sharePath,
      showCancel: false,
      confirmText: '复制'
    });
  }
}); 