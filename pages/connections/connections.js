// pages/connections/connections.js
Page({
  data: {
    activeTab: 'received', // received, sent, established
    receivedRequests: [],
    sentRequests: [],
    establishedConnections: [],
    loading: false,
    refreshing: false
  },

  onLoad() {
    this.loadAllConnections();
  },

  onShow() {
    // 每次显示页面时刷新数据
    this.loadAllConnections();
  },

  /**
   * 切换标签页
   */
  onTabChange(e) {
    const { tab } = e.currentTarget.dataset;
    this.setData({ activeTab: tab });
  },

  /**
   * 加载所有连接数据
   */
  async loadAllConnections() {
    this.setData({ loading: true });
    
    try {
      await Promise.all([
        this.loadReceivedRequests(),
        this.loadSentRequests(),
        this.loadEstablishedConnections()
      ]);
    } catch (error) {
      console.error('加载连接数据失败:', error);
      wx.showToast({ title: '加载失败', icon: 'none' });
    } finally {
      this.setData({ loading: false });
    }
  },

  /**
   * 加载收到的连接请求
   */
  async loadReceivedRequests() {
    try {
      const result = await wx.cloud.callFunction({
        name: 'connections',
        data: {
          action: 'getConnectionRequests',
          data: { type: 'received', status: 'pending' }
        }
      });
      
      if (result.result.success) {
        this.setData({
          receivedRequests: result.result.data
        });
      }
    } catch (error) {
      console.error('加载收到的请求失败:', error);
    }
  },

  /**
   * 加载发送的连接请求
   */
  async loadSentRequests() {
    try {
      const result = await wx.cloud.callFunction({
        name: 'connections',
        data: {
          action: 'getConnectionRequests',
          data: { type: 'sent' }
        }
      });
      
      if (result.result.success) {
        this.setData({
          sentRequests: result.result.data
        });
      }
    } catch (error) {
      console.error('加载发送的请求失败:', error);
    }
  },

  /**
   * 加载已建立的连接
   */
  async loadEstablishedConnections() {
    try {
      const result = await wx.cloud.callFunction({
        name: 'connections',
        data: {
          action: 'getMyConnections',
          data: {}
        }
      });
      
      if (result.result.success) {
        this.setData({
          establishedConnections: result.result.data
        });
      }
    } catch (error) {
      console.error('加载已建立连接失败:', error);
    }
  },

  /**
   * 下拉刷新
   */
  async onPullDownRefresh() {
    this.setData({ refreshing: true });
    await this.loadAllConnections();
    this.setData({ refreshing: false });
    wx.stopPullDownRefresh();
  },

  /**
   * 响应连接请求
   */
  onRespondToRequest(e) {
    const { connectionId } = e.currentTarget.dataset;
    wx.navigateTo({
      url: `/pages/connection-confirm/connection-confirm?type=respond&connectionId=${connectionId}`
    });
  },

  /**
   * 查看连接详情
   */
  onViewConnection(e) {
    const { connectionId } = e.currentTarget.dataset;
    wx.navigateTo({
      url: `/pages/connection-detail/connection-detail?connectionId=${connectionId}`
    });
  },

  /**
   * 复制联系方式
   */
  onCopyContact(e) {
    const { contact, type } = e.currentTarget.dataset;
    
    wx.setClipboardData({
      data: contact,
      success: () => {
        wx.showToast({
          title: `${type}已复制`,
          icon: 'success'
        });
      }
    });
  },

  /**
   * 格式化时间
   */
  formatTime(timestamp) {
    const date = new Date(timestamp);
    const now = new Date();
    const diff = now - date;
    
    if (diff < 60000) {
      return '刚刚';
    } else if (diff < 3600000) {
      return `${Math.floor(diff / 60000)}分钟前`;
    } else if (diff < 86400000) {
      return `${Math.floor(diff / 3600000)}小时前`;
    } else {
      return `${Math.floor(diff / 86400000)}天前`;
    }
  },

  /**
   * 获取连接状态文本
   */
  getStatusText(status) {
    const statusMap = {
      'pending': '待回复',
      'confirmed': '已连接',
      'rejected': '已拒绝',
      'expired': '已过期'
    };
    return statusMap[status] || status;
  },

  /**
   * 获取连接类型文本
   */
  getConnectionTypeText(type) {
    const typeMap = {
      'professional': '职业交流',
      'social': '社交互动',
      'collaboration': '合作机会'
    };
    return typeMap[type] || type;
  }
});
