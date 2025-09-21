// pages/connection-confirm/connection-confirm.js
const app = getApp();

Page({
  data: {
    challengeId: '',
    targetId: '',
    targetName: '',
    type: '', // 'request' | 'target_response' | 'respond'
    connectionRequest: null,
    connectionType: 'professional',
    message: '',
    contactInfo: {
      wechat: '',
      phone: '',
      email: ''
    },
    userSettings: null,
    loading: false
  },

  onLoad(options) {
    console.log('连接确认页面加载:', options);
    
    this.setData({
      challengeId: options.challengeId,
      targetId: options.targetId,
      targetName: decodeURIComponent(options.targetName || ''),
      type: options.type,
      connectionRequestId: options.connectionId
    });
    
    this.initPage();
  },

  async initPage() {
    await this.loadUserSettings();
    
    if (this.data.type === 'respond') {
      await this.loadConnectionRequest();
    }
  },

  /**
   * 加载用户设置
   */
  async loadUserSettings() {
    try {
      const result = await wx.cloud.callFunction({
        name: 'users',
        data: {
          action: 'getProfile'
        }
      });
      
      if (result.result.success) {
        const user = result.result.data;
        this.setData({
          userSettings: user.settings || {},
          contactInfo: {
            wechat: user.contactInfo?.wechat?.value || '',
            phone: user.contactInfo?.phone?.value || '',
            email: user.contactInfo?.email?.value || ''
          }
        });
      }
    } catch (error) {
      console.error('加载用户设置失败:', error);
    }
  },

  /**
   * 加载连接请求详情
   */
  async loadConnectionRequest() {
    if (!this.data.connectionRequestId) return;
    
    try {
      wx.showLoading({ title: '加载中...' });
      
      const result = await wx.cloud.callFunction({
        name: 'connections',
        data: {
          action: 'getConnectionDetails',
          data: { connectionId: this.data.connectionRequestId }
        }
      });
      
      wx.hideLoading();
      
      if (result.result.success) {
        this.setData({
          connectionRequest: result.result.data
        });
      } else {
        wx.showToast({ title: '加载失败', icon: 'none' });
        setTimeout(() => wx.navigateBack(), 1500);
      }
    } catch (error) {
      wx.hideLoading();
      console.error('加载连接请求失败:', error);
      wx.showToast({ title: '网络错误', icon: 'none' });
    }
  },

  /**
   * 连接类型改变
   */
  onConnectionTypeChange(e) {
    this.setData({
      connectionType: e.detail.value
    });
  },

  /**
   * 消息输入
   */
  onMessageInput(e) {
    this.setData({
      message: e.detail.value
    });
  },

  /**
   * 联系方式输入
   */
  onContactInfoInput(e) {
    const { field } = e.currentTarget.dataset;
    const value = e.detail.value;
    
    this.setData({
      [`contactInfo.${field}`]: value
    });
  },

  /**
   * 发起连接请求
   */
  async onSubmitRequest() {
    const { challengeId, targetId, connectionType, message } = this.data;
    
    if (!message.trim()) {
      wx.showToast({ title: '请填写连接消息', icon: 'none' });
      return;
    }
    
    this.setData({ loading: true });
    wx.showLoading({ title: '发送中...' });
    
    try {
      const result = await wx.cloud.callFunction({
        name: 'connections',
        data: {
          action: 'requestConnection',
          data: {
            challengeId,
            targetId,
            connectionType,
            message
          }
        }
      });
      
      wx.hideLoading();
      this.setData({ loading: false });
      
      if (result.result.success) {
        wx.showModal({
          title: '发送成功',
          content: '连接请求已发送，请等待对方回复',
          showCancel: false,
          confirmText: '知道了',
          success: () => {
            wx.navigateBack();
          }
        });
      } else {
        wx.showToast({ 
          title: result.result.error || '发送失败', 
          icon: 'none' 
        });
      }
    } catch (error) {
      wx.hideLoading();
      this.setData({ loading: false });
      console.error('发送连接请求失败:', error);
      wx.showToast({ title: '网络错误，请重试', icon: 'none' });
    }
  },

  /**
   * 确认连接
   */
  async onConfirmConnection() {
    const { connectionRequestId, contactInfo } = this.data;
    
    // 验证必要的联系方式
    const hasContactInfo = contactInfo.wechat || contactInfo.phone || contactInfo.email;
    if (!hasContactInfo) {
      wx.showToast({ title: '请至少填写一种联系方式', icon: 'none' });
      return;
    }
    
    this.setData({ loading: true });
    wx.showLoading({ title: '确认中...' });
    
    try {
      const result = await wx.cloud.callFunction({
        name: 'connections',
        data: {
          action: 'respondToConnection',
          data: {
            connectionId: connectionRequestId,
            response: 'confirm',
            contactInfo: this.filterContactInfo(contactInfo)
          }
        }
      });
      
      wx.hideLoading();
      this.setData({ loading: false });
      
      if (result.result.success) {
        wx.showModal({
          title: '连接成功',
          content: '你们已经成功建立连接！联系方式已交换',
          showCancel: false,
          confirmText: '太好了',
          success: () => {
            wx.navigateBack();
          }
        });
      } else {
        wx.showToast({ 
          title: result.result.error || '确认失败', 
          icon: 'none' 
        });
      }
    } catch (error) {
      wx.hideLoading();
      this.setData({ loading: false });
      console.error('确认连接失败:', error);
      wx.showToast({ title: '网络错误，请重试', icon: 'none' });
    }
  },

  /**
   * 拒绝连接
   */
  async onRejectConnection() {
    const { connectionRequestId } = this.data;
    
    wx.showModal({
      title: '确认拒绝',
      content: '确定要拒绝这个连接请求吗？',
      confirmText: '拒绝',
      cancelText: '取消',
      success: async (res) => {
        if (!res.confirm) return;
        
        this.setData({ loading: true });
        wx.showLoading({ title: '处理中...' });
        
        try {
          const result = await wx.cloud.callFunction({
            name: 'connections',
            data: {
              action: 'respondToConnection',
              data: {
                connectionId: connectionRequestId,
                response: 'reject'
              }
            }
          });
          
          wx.hideLoading();
          this.setData({ loading: false });
          
          if (result.result.success) {
            wx.showToast({ title: '已拒绝', icon: 'success' });
            setTimeout(() => wx.navigateBack(), 1500);
          } else {
            wx.showToast({ 
              title: result.result.error || '操作失败', 
              icon: 'none' 
            });
          }
        } catch (error) {
          wx.hideLoading();
          this.setData({ loading: false });
          console.error('拒绝连接失败:', error);
          wx.showToast({ title: '网络错误，请重试', icon: 'none' });
        }
      }
    });
  },

  /**
   * 过滤空的联系方式
   */
  filterContactInfo(contactInfo) {
    const filtered = {};
    Object.keys(contactInfo).forEach(key => {
      if (contactInfo[key] && contactInfo[key].trim()) {
        filtered[key] = contactInfo[key].trim();
      }
    });
    return filtered;
  },

  /**
   * 快速确认连接（目标用户响应）
   */
  async onQuickConfirm() {
    const { challengeId, targetId, contactInfo } = this.data;
    
    // 验证联系方式
    const hasContactInfo = contactInfo.wechat || contactInfo.phone || contactInfo.email;
    if (!hasContactInfo) {
      wx.showToast({ title: '请至少填写一种联系方式', icon: 'none' });
      return;
    }
    
    this.setData({ loading: true });
    wx.showLoading({ title: '建立连接中...' });
    
    try {
      // 先发起连接请求
      const requestResult = await wx.cloud.callFunction({
        name: 'connections',
        data: {
          action: 'requestConnection',
          data: {
            challengeId,
            targetId,
            connectionType: 'professional',
            message: '我是挑战目标，愿意与你建立连接'
          }
        }
      });
      
      if (!requestResult.result.success) {
        throw new Error(requestResult.result.error);
      }
      
      // 立即确认连接
      const confirmResult = await wx.cloud.callFunction({
        name: 'connections',
        data: {
          action: 'respondToConnection',
          data: {
            connectionId: requestResult.result.data._id,
            response: 'confirm',
            contactInfo: this.filterContactInfo(contactInfo)
          }
        }
      });
      
      wx.hideLoading();
      this.setData({ loading: false });
      
      if (confirmResult.result.success) {
        wx.showModal({
          title: '连接成功',
          content: '你们已经成功建立连接！联系方式已交换',
          showCancel: false,
          confirmText: '太好了',
          success: () => {
            wx.navigateBack();
          }
        });
      } else {
        wx.showToast({ 
          title: confirmResult.result.error || '连接失败', 
          icon: 'none' 
        });
      }
    } catch (error) {
      wx.hideLoading();
      this.setData({ loading: false });
      console.error('快速确认连接失败:', error);
      wx.showToast({ title: '网络错误，请重试', icon: 'none' });
    }
  }
});
