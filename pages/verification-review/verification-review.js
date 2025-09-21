// pages/verification-review/verification-review.js
Page({
  data: {
    challengeId: '',
    challenge: null,
    verifications: [],
    loading: true,
    processing: false
  },

  onLoad(options) {
    this.setData({
      challengeId: options.challengeId
    });
    this.loadData();
  },

  /**
   * 加载数据
   */
  async loadData() {
    await Promise.all([
      this.loadChallenge(),
      this.loadVerifications()
    ]);
    this.setData({ loading: false });
  },

  /**
   * 加载挑战信息
   */
  async loadChallenge() {
    try {
      const result = await wx.cloud.callFunction({
        name: 'challenges',
        data: {
          action: 'get',
          data: { challengeId: this.data.challengeId }
        }
      });
      
      if (result.result.success) {
        this.setData({
          challenge: result.result.data
        });
      }
    } catch (error) {
      console.error('加载挑战失败:', error);
    }
  },

  /**
   * 加载验证列表
   */
  async loadVerifications() {
    try {
      const result = await wx.cloud.callFunction({
        name: 'challenges',
        data: {
          action: 'getTargetVerifications',
          data: { challengeId: this.data.challengeId }
        }
      });
      
      if (result.result.success) {
        this.setData({
          verifications: result.result.data
        });
      }
    } catch (error) {
      console.error('加载验证列表失败:', error);
    }
  },

  /**
   * 确认身份
   */
  async onConfirmIdentity(e) {
    const { verificationId } = e.currentTarget.dataset;
    
    wx.showModal({
      title: '确认身份',
      content: '确认这个人就是你要找的目标吗？确认后挑战将完成，你们将自动建立连接。',
      confirmText: '确认',
      cancelText: '取消',
      success: async (res) => {
        if (res.confirm) {
          await this.processVerification(verificationId, 'confirm');
        }
      }
    });
  },

  /**
   * 拒绝身份
   */
  async onRejectIdentity(e) {
    const { verificationId } = e.currentTarget.dataset;
    
    wx.showModal({
      title: '拒绝身份验证',
      content: '确定要拒绝这个身份验证吗？你可以在下一步提供反馈意见。',
      confirmText: '拒绝',
      cancelText: '取消',
      success: async (res) => {
        if (res.confirm) {
          this.showFeedbackInput(verificationId);
        }
      }
    });
  },

  /**
   * 显示反馈输入
   */
  showFeedbackInput(verificationId) {
    wx.showModal({
      title: '提供反馈',
      content: '请告诉对方为什么身份验证未通过：',
      editable: true,
      placeholderText: '例如：提供的信息不够具体...',
      success: async (res) => {
        if (res.confirm) {
          await this.processVerification(verificationId, 'reject', res.content);
        }
      }
    });
  },

  /**
   * 处理验证
   */
  async processVerification(verificationId, action, feedback = '') {
    this.setData({ processing: true });
    wx.showLoading({ title: action === 'confirm' ? '确认中...' : '处理中...' });
    
    try {
      const result = await wx.cloud.callFunction({
        name: 'challenges',
        data: {
          action: 'confirmTargetIdentity',
          data: {
            verificationId,
            action,
            feedback
          }
        }
      });
      
      wx.hideLoading();
      this.setData({ processing: false });
      
      if (result.result.success) {
        if (action === 'confirm') {
          wx.showModal({
            title: '🎉 挑战完成！',
            content: '身份验证通过，挑战成功完成！你们已经自动建立连接，可以开始交流了。',
            showCancel: false,
            confirmText: '太好了',
            success: () => {
              wx.navigateBack();
            }
          });
        } else {
          wx.showToast({ title: '已拒绝', icon: 'success' });
          setTimeout(() => {
            this.loadVerifications();
          }, 1500);
        }
      } else {
        wx.showToast({ 
          title: result.result.error || '操作失败', 
          icon: 'none' 
        });
      }
    } catch (error) {
      wx.hideLoading();
      this.setData({ processing: false });
      console.error('处理验证失败:', error);
      wx.showToast({ title: '网络错误，请重试', icon: 'none' });
    }
  },

  /**
   * 查看详细信息
   */
  onViewDetails(e) {
    const { index } = e.currentTarget.dataset;
    const verification = this.data.verifications[index];
    
    let details = `身份描述：\n${verification.verificationInfo.identity}\n\n`;
    details += `身份凭证：\n${verification.verificationInfo.credentials}\n\n`;
    
    if (verification.verificationInfo.experience) {
      details += `相关经历：\n${verification.verificationInfo.experience}\n\n`;
    }
    
    if (verification.verificationInfo.contactHint) {
      details += `联系方式提示：\n${verification.verificationInfo.contactHint}\n\n`;
    }
    
    if (verification.verificationInfo.additionalInfo) {
      details += `补充信息：\n${verification.verificationInfo.additionalInfo}`;
    }
    
    wx.showModal({
      title: `${verification.userInfo.nickName}的验证信息`,
      content: details,
      showCancel: false,
      confirmText: '知道了'
    });
  },

  /**
   * 格式化时间
   */
  formatTime(timestamp) {
    const date = new Date(timestamp);
    return `${date.getMonth() + 1}/${date.getDate()} ${date.getHours()}:${date.getMinutes().toString().padStart(2, '0')}`;
  },

  /**
   * 获取状态文本
   */
  getStatusText(status) {
    const statusMap = {
      'pending': '待处理',
      'confirmed': '已确认',
      'rejected': '已拒绝'
    };
    return statusMap[status] || status;
  }
});
