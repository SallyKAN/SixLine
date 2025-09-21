// 数据库初始化页面
Page({
  data: {
    loading: false,
    result: null
  },

  /**
   * 初始化数据库
   */
  async initDatabase() {
    this.setData({ loading: true, result: null });
    
    try {
      const result = await wx.cloud.callFunction({
        name: 'init-db'
      });
      
      console.log('数据库初始化结果:', result);
      
      this.setData({
        loading: false,
        result: result.result
      });
      
      if (result.result.success) {
        wx.showModal({
          title: '初始化成功',
          content: '数据库集合创建完成！',
          showCancel: false,
          confirmText: '知道了'
        });
      } else {
        wx.showModal({
          title: '初始化失败',
          content: result.result.message || '初始化失败',
          showCancel: false,
          confirmText: '知道了'
        });
      }
    } catch (error) {
      this.setData({ loading: false });
      console.error('初始化数据库失败:', error);
      
      wx.showModal({
        title: '初始化失败',
        content: '网络错误，请重试',
        showCancel: false,
        confirmText: '知道了'
      });
    }
  }
});
