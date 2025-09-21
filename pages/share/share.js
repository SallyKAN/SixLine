// pages/share/share.js
import storage from '../../services/utils/storage.js';
import ShareCardGenerator from '../../utils/share-card-generator.js';
import { getCurrentUser } from '../../utils/user-manager.js';

Page({
  data: {
    challenge: null,
    progressWidth: 0,
    showShareModal: false,
    shareData: null // 新增分享数据
  },

  onLoad(options) {
    const challengeId = options.id;
    this.loadChallenge(challengeId);
  },

  /**
   * 加载挑战信息
   */
  async loadChallenge(challengeId) {
    console.log('分享页面加载挑战:', challengeId);
    
    wx.showLoading({ title: '加载中...' });
    
    try {
      const result = await wx.cloud.callFunction({
        name: 'challenges',
        data: {
          action: 'get',
          data: { challengeId }
        }
      });
      
      wx.hideLoading();
      
      if (result.result.success) {
        const challenge = result.result.data;
        const progressWidth = Math.min((challenge.steps / 6) * 100, 100);
        
        this.setData({
          challenge: challenge,
          progressWidth: progressWidth
        });
      } else {
        throw new Error(result.result.error);
      }
    } catch (error) {
      wx.hideLoading();
      console.error('获取挑战失败:', error);
      
      wx.showModal({
        title: '加载失败',
        content: '挑战信息加载失败，请检查网络连接',
        confirmText: '重试',
        cancelText: '返回',
        success: (res) => {
          if (res.confirm) {
            this.loadChallenge(challengeId);
          } else {
            wx.navigateBack();
          }
        }
      });
    }
  },

  /**
   * 显示分享模态框
   */
  showShareModal() {
    if (!this.data.challenge) {
      wx.showToast({
        title: '挑战信息加载失败',
        icon: 'none'
      });
      return;
    }

    this.setData({
      showShareModal: true
    });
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
   * 处理分享事件
   */
  handleShare(e) {
    const { type, challenge } = e.detail;
    
    switch (type) {
      case 'moments':
        this.shareToMoments(challenge);
        break;
      case 'save':
        this.saveShareImage(challenge);
        break;
    }
    
    this.hideShareModal();
  },

  /**
   * 处理设置分享数据
   */
  handleSetShareData(e) {
    const { shareData } = e.detail;
    
    // 先生成分享卡片图片
    this.generateShareCard().then(imagePath => {
      // 设置分享数据，包含生成的图片
      this.setData({
        shareData: {
          ...shareData,
          imageUrl: imagePath // 添加生成的图片路径
        }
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
    }).catch(error => {
      console.error('生成分享图片失败:', error);
      // 如果生成图片失败，使用默认分享数据
      this.setData({
        shareData: shareData
      });
      
      wx.showShareMenu({
        withShareTicket: true,
        menus: ['shareAppMessage']
      });
      
      wx.showToast({
        title: '点击右上角分享',
        icon: 'none',
        duration: 2000
      });
    });
  },

  /**
   * 分享给好友
   */
  shareToFriend(challenge) {
    // 获取当前用户信息
    const currentUser = getCurrentUser();
    const inviterId = currentUser ? currentUser.id : '我';
    
    // 设置分享数据
    this.setData({
      shareData: {
        title: `【浮络挑战】我正在尝试连接${challenge.target}，你能帮我吗？`,
        path: `/pages/challenge/challenge?id=${challenge.challengeId || challenge.id}&inviter=${inviterId}`
        // 移除imageUrl，使用默认分享图片
      }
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
   * 分享到群组
   */
  shareToGroup(challenge) {
    // 获取当前用户信息
    const currentUser = getCurrentUser();
    const inviterId = currentUser ? currentUser.id : '我';
    
    // 设置分享数据
    this.setData({
      shareData: {
        title: `【浮络挑战】我正在尝试连接${challenge.target}，你能帮我吗？`,
        path: `/pages/challenge/challenge?id=${challenge.challengeId || challenge.id}&inviter=${inviterId}`
        // 移除imageUrl，使用默认分享图片
      }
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
   * 分享到朋友圈
   */
  shareToMoments(challenge) {
    // 生成分享卡片并保存到相册
    this.generateShareCard().then(function(imagePath) {
      // 保存图片到相册
      wx.saveImageToPhotosAlbum({
        filePath: imagePath,
        success: function() {
          wx.showToast({
            title: '分享卡片已保存到相册',
            icon: 'success'
          });
        },
        fail: function() {
          wx.showToast({
            title: '保存失败，请检查权限',
            icon: 'none'
          });
        }
      });
    }).catch(function(error) {
      console.error('生成分享卡片失败:', error);
      wx.showToast({
        title: '生成分享卡片失败',
        icon: 'none'
      });
    });
  },

  /**
   * 保存分享图片
   */
  saveShareImage(challenge) {
    this.generateShareCard().then(function(imagePath) {
      wx.saveImageToPhotosAlbum({
        filePath: imagePath,
        success: function() {
          wx.showToast({
            title: '图片已保存到相册',
            icon: 'success'
          });
        },
        fail: function() {
          wx.showToast({
            title: '保存失败，请检查权限',
            icon: 'none'
          });
        }
      });
    }).catch(function(error) {
      console.error('生成分享图片失败:', error);
      wx.showToast({
        title: '生成分享图片失败',
        icon: 'none'
      });
    });
  },

  /**
   * 生成二维码
   */
  showQRCode() {
    if (!this.data.challenge) {
      wx.showToast({
        title: '挑战信息加载失败',
        icon: 'none'
      });
      return;
    }

    wx.showModal({
      title: '二维码功能',
      content: '二维码功能需要后端支持，当前为演示版本。您可以截图当前页面作为分享卡片。',
      showCancel: false,
      confirmText: '我知道了'
    });
  },

  /**
   * 生成分享卡片
   */
  generateShareCard() {
    return new Promise(async (resolve, reject) => {
      try {
        const generator = new ShareCardGenerator();
        const imagePath = await generator.generateShareCard(this.data.challenge);
        resolve(imagePath);
      } catch (error) {
        console.error('生成分享卡片失败:', error);
        reject(error);
      }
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
    if (!this.data.challenge) {
      return {
        title: '浮络 - 验证浮络理论',
        path: '/pages/index/index'
      };
    }
    
    // 获取当前用户信息
    const currentUser = getCurrentUser();
    const inviterId = currentUser ? currentUser.id : '我';
    
    // 生成分享图片
    return new Promise(async (resolve) => {
      try {
        const imagePath = await this.generateShareCard();
        resolve({
          title: `【浮络挑战】我正在尝试连接${this.data.challenge.target}，你能帮我吗？`,
          path: `/pages/challenge/challenge?id=${this.data.challenge.challengeId || this.data.challenge.id}&inviter=${inviterId}`,
          imageUrl: imagePath
        });
      } catch (error) {
        console.error('生成分享图片失败:', error);
        resolve({
          title: `【浮络挑战】我正在尝试连接${this.data.challenge.target}，你能帮我吗？`,
          path: `/pages/challenge/challenge?id=${this.data.challenge.challengeId || this.data.challenge.id}&inviter=${inviterId}`
        });
      }
    });
  },

  /**
   * 分享到朋友圈
   */
  onShareTimeline() {
    if (!this.data.challenge) {
      return {
        title: '浮络 - 发起连接挑战，验证浮络理论'
      };
    }
    
    return {
      title: `【浮络挑战】我正在尝试连接${this.data.challenge.target}，你能帮我吗？`
    };
  }
});