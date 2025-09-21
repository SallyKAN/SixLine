// pages/target-verification/target-verification.js
const app = getApp();

Page({
  data: {
    challengeId: '',
    challenge: null,
    verificationInfo: {
      identity: '',           // 身份描述
      credentials: '',        // 凭证信息
      experience: '',         // 相关经历
      contactHint: '',        // 联系方式提示
      additionalInfo: ''      // 补充信息
    },
    contactInfo: {
      wechat: '',
      phone: '',
      email: ''
    },
    loading: false,
    submitting: false
  },

  onLoad(options) {
    this.setData({
      challengeId: options.challengeId
    });
    this.loadChallenge();
  },

  /**
   * 加载挑战信息
   */
  async loadChallenge() {
    wx.showLoading({ title: '加载中...' });
    
    try {
      const result = await wx.cloud.callFunction({
        name: 'challenges',
        data: {
          action: 'get',
          data: { challengeId: this.data.challengeId }
        }
      });
      
      wx.hideLoading();
      
      if (result.result.success) {
        this.setData({
          challenge: result.result.data
        });
      } else {
        wx.showToast({ title: '加载失败', icon: 'none' });
        setTimeout(() => wx.navigateBack(), 1500);
      }
    } catch (error) {
      wx.hideLoading();
      console.error('加载挑战失败:', error);
      wx.showToast({ title: '网络错误', icon: 'none' });
    }
  },

  /**
   * 输入验证信息
   */
  onVerificationInput(e) {
    const { field } = e.currentTarget.dataset;
    const value = e.detail.value;
    
    this.setData({
      [`verificationInfo.${field}`]: value
    });
  },

  /**
   * 输入联系方式
   */
  onContactInput(e) {
    const { field } = e.currentTarget.dataset;
    const value = e.detail.value;
    
    this.setData({
      [`contactInfo.${field}`]: value
    });
  },

  /**
   * 提交身份验证
   */
  async onSubmitVerification() {
    const { verificationInfo, contactInfo, challengeId } = this.data;
    
    // 验证必填信息
    if (!verificationInfo.identity.trim()) {
      wx.showToast({ title: '请描述你的身份', icon: 'none' });
      return;
    }
    
    if (!verificationInfo.credentials.trim()) {
      wx.showToast({ title: '请提供身份凭证', icon: 'none' });
      return;
    }
    
    // 验证联系方式
    const hasContact = contactInfo.wechat || contactInfo.phone || contactInfo.email;
    if (!hasContact) {
      wx.showToast({ title: '请至少填写一种联系方式', icon: 'none' });
      return;
    }
    
    this.setData({ submitting: true });
    wx.showLoading({ title: '提交中...' });
    
    try {
      const requestData = {
        action: 'submitTargetVerification',
        data: {
          challengeId,
          verificationInfo: this.filterEmptyFields(verificationInfo),
          contactInfo: this.filterEmptyFields(contactInfo)
        }
      };
      
      console.log('提交身份验证请求:', requestData);
      console.log('action值:', requestData.action);
      console.log('action类型:', typeof requestData.action);
      
      const result = await wx.cloud.callFunction({
        name: 'challenges',
        data: requestData
      });
      
      console.log('云函数返回结果:', result);
      
      wx.hideLoading();
      this.setData({ submitting: false });
      
      if (result.result.success) {
        wx.showModal({
          title: '验证信息已提交',
          content: '你的身份验证信息已发送给挑战发起者，请等待确认。一旦确认，你们就可以建立连接了！',
          showCancel: false,
          confirmText: '知道了',
          success: () => {
            wx.navigateBack();
          }
        });
      } else {
        console.error('提交验证失败，云函数返回错误:', result.result);
        wx.showModal({
          title: '提交失败',
          content: result.result.error || '提交失败，请检查网络连接后重试',
          showCancel: false,
          confirmText: '知道了'
        });
      }
    } catch (error) {
      wx.hideLoading();
      this.setData({ submitting: false });
      console.error('提交验证失败:', error);
      
      // 更详细的错误信息
      let errorMessage = '网络错误，请重试';
      if (error.errMsg) {
        if (error.errMsg.includes('云函数调用失败')) {
          errorMessage = '云函数调用失败，请检查云开发环境配置';
        } else if (error.errMsg.includes('网络')) {
          errorMessage = '网络连接异常，请检查网络后重试';
        }
      }
      
      wx.showModal({
        title: '提交失败',
        content: errorMessage,
        showCancel: false,
        confirmText: '知道了'
      });
    }
  },

  /**
   * 过滤空字段
   */
  filterEmptyFields(obj) {
    const filtered = {};
    Object.keys(obj).forEach(key => {
      if (obj[key] && obj[key].trim()) {
        filtered[key] = obj[key].trim();
      }
    });
    return filtered;
  },

  /**
   * 显示验证提示
   */
  showVerificationTips() {
    const challenge = this.data.challenge;
    if (!challenge) return;
    
    wx.showModal({
      title: '验证提示',
      content: `为了证明你是"${challenge.target}"，你可以提供：\n\n• 工作证明（如工作邮箱、工牌等）\n• 专业资质或证书\n• 相关项目或作品\n• 社交媒体资料链接\n• 其他能证明身份的信息\n\n发起者会根据这些信息判断你是否是他们要找的人。`,
      showCancel: false,
      confirmText: '我明白了'
    });
  }
});
