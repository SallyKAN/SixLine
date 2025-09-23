// components/common/share-modal/share-modal.js
Component({
  properties: {
    visible: {
      type: Boolean,
      value: false
    },
    challenge: {
      type: Object,
      value: null
    }
  },

  data: {
    progressWidth: 0
  },

  observers: {
    'challenge': function(challenge) {
      if (challenge) {
        const progressWidth = Math.min((challenge.steps / 6) * 100, 100);
        this.setData({
          progressWidth: progressWidth
        });
      }
    }
  },

  methods: {
    /**
     * 关闭模态框
     */
    onClose() {
      this.triggerEvent('close');
    },

    /**
     * 点击遮罩层
     */
    onMaskTap() {
      this.onClose();
    },

    /**
     * 点击内容区域
     */
    onContentTap() {
      // 阻止事件冒泡
    },

    /**
     * 分享给好友 - 使用开放能力按钮
     */
    onShareToFriend() {
      // 获取当前用户信息
      const app = getApp();
      const currentUser = app.getUserInfo();
      const inviterId = currentUser ? currentUser.id : '我';
      
      const sharePath = `pages/challenge/challenge?id=${this.data.challenge.challengeId || this.data.challenge.id}`;
      
      console.log('=== 分享给好友调试信息 ===');
      console.log('挑战数据:', this.data.challenge);
      console.log('挑战ID:', this.data.challenge.challengeId || this.data.challenge.id);
      console.log('邀请人ID:', inviterId);
      console.log('分享路径:', sharePath);
      console.log('分享标题:', `我正在挑战连接${this.data.challenge.target}，快来帮我一起完成挑战！`);
      
      // 设置分享数据到父页面
      this.triggerEvent('setShareData', {
        shareData: {
          title: `我正在挑战连接${this.data.challenge.target}，快来帮我一起完成挑战！`,
          path: sharePath
        }
      });
      
      // 关闭弹窗
      this.onClose();
    },

    /**
     * 分享到群组 - 使用开放能力按钮
     */
    onShareToGroup() {
      // 获取当前用户信息
      const app = getApp();
      const currentUser = app.getUserInfo();
      const inviterId = currentUser ? currentUser.id : '我';
      
      // 设置分享数据到父页面
      this.triggerEvent('setShareData', {
        shareData: {
          title: `我正在挑战连接${this.data.challenge.target}，快来帮我一起完成挑战！`,
          path: `pages/challenge/challenge?id=${this.data.challenge.challengeId || this.data.challenge.id}&inviter=${inviterId}`
        }
      });
      
      // 关闭弹窗
      this.onClose();
    },

    /**
     * 直接分享 - 手动触发分享
     */
    onDirectShare() {
      console.log('=== 直接分享被点击 ===');
      
      // 获取当前用户信息
      const app = getApp();
      const currentUser = app.getUserInfo();
      const inviterId = currentUser ? currentUser.id : '我';
      
      const sharePath = `pages/challenge/challenge?id=${this.data.challenge.challengeId || this.data.challenge.id}`;
      
      console.log('=== 分享给好友调试信息 ===');
      console.log('挑战数据:', this.data.challenge);
      console.log('挑战ID:', this.data.challenge.challengeId || this.data.challenge.id);
      console.log('邀请人ID:', inviterId);
      console.log('分享路径:', sharePath);
      console.log('分享标题:', `我正在挑战连接${this.data.challenge.target}，快来帮我一起完成挑战！`);
      
      // 设置分享数据到父页面
      this.triggerEvent('setShareData', {
        shareData: {
          title: `我正在挑战连接${this.data.challenge.target}，快来帮我一起完成挑战！`,
          path: sharePath
        }
      });
      
      // 关闭弹窗
      this.onClose();
    },

    /**
     * 分享到朋友圈
     */
    onShareToMoments() {
      this.triggerEvent('share', {
        type: 'moments',
        challenge: this.data.challenge
      });
    },

    /**
     * 保存图片
     */
    onSaveImage() {
      this.triggerEvent('share', {
        type: 'save',
        challenge: this.data.challenge
      });
    },

    /**
     * 复制链接
     */
    onCopyLink() {
      // 获取当前用户信息
      const app = getApp();
      const currentUser = app.getUserInfo();
      const inviterId = currentUser ? currentUser.id : '我';
      
      const shareUrl = `/pages/challenge/challenge?id=${this.data.challenge.challengeId || this.data.challenge.id}&inviter=${inviterId}`;
      
      // 复制到剪贴板
      wx.setClipboardData({
        data: shareUrl,
        success: function() {
          wx.showToast({
            title: '链接已复制',
            icon: 'success'
          });
        },
        fail: function() {
          wx.showToast({
            title: '复制失败',
            icon: 'none'
          });
        }
      });
    }
  }
}); 