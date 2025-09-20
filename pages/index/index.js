// index.js
import storage from '../../services/utils/storage.js';
import { initMockData } from '../../utils/mock-data.js';

Page({
  data: {
    hasUserInfo: false,
    canIUseGetUserProfile: false,
    searchTarget: '',
    hotChallenges: [
      {
        id: 'challenge_001',
        tag: '≤3度',
        title: '连接 NASA 工程师',
        description: '探索太空相关岗位与项目门道, 获取第一手资讯。',
        peopleCount: '1,284 人在尝试',
        statusIcon: '⏰',
        statusText: '本周热度↑',
        actionText: '去挑战'
      },
      {
        id: 'challenge_002',
        tag: '校友',
        title: '连接 清华大学学生',
        description: '对接顶尖学府群体, 建立学术与项目合作。',
        peopleCount: '3,052',
        statusIcon: '⭐',
        statusText: '推荐',
        actionText: '去挑战'
      },
      {
        id: 'challenge_003',
        tag: '公务',
        title: '连接 公务员',
        description: '了解政府工作体系与合作窗口。',
        peopleCount: '876',
        statusIcon: '📍',
        statusText: '华东',
        actionText: '去挑战'
      }
    ]
  },

  onLoad() {
    this.initUserInfo();
    this.initMockData();
  },

  onShow() {
    // 更新tabBar状态
    if (typeof this.getTabBar === 'function' && this.getTabBar()) {
      this.getTabBar().setData({
        selected: 0
      });
    }
  },

  /**
   * 初始化用户信息
   */
  initUserInfo() {
    if (wx.getUserProfile) {
      this.setData({
        canIUseGetUserProfile: true
      });
    }

    const savedUserInfo = storage.get('userInfo', true);
    if (savedUserInfo) {
      this.setData({
        hasUserInfo: true
      });
    }
  },

  /**
   * 初始化模拟数据
   */
  initMockData() {
    initMockData();
  },

  /**
   * 搜索输入处理
   */
  onSearchInput(e) {
    this.setData({
      searchTarget: e.detail.value
    });
  },

  /**
   * 选择示例目标
   */
  selectExample(e) {
    const target = e.currentTarget.dataset.target;
    this.setData({
      searchTarget: target
    });
  },

  /**
   * 显示原理说明
   */
  showPrinciple() {
    wx.showModal({
      title: '浮络原理',
      content: '浮络理论认为，任何两个人之间最多通过6个人就能建立联系。我们通过社交网络验证这个理论，帮助用户找到通往目标的社交路径。',
      showCancel: false,
      confirmText: '明白了'
    });
  },

  /**
   * 选择热门挑战
   */
  selectChallenge(e) {
    const challenge = e.currentTarget.dataset.challenge;
    this.setData({
      searchTarget: challenge.title.replace('连接 ', '')
    });
  },

  /**
   * 创建新挑战
   */
  createChallenge() {
    if (!this.data.searchTarget.trim()) {
      wx.showToast({
        title: '请输入目标描述',
        icon: 'none'
      });
      return;
    }

    // 检查用户是否完成了个人信息设置
    const userInfo = storage.get('userInfo', true);
    if (!userInfo || !userInfo.hasWechatAuth || !userInfo.nickName || !userInfo.avatarUrl) {
      wx.showModal({
        title: '完善个人信息',
        content: '创建挑战前需要完善个人信息（头像和昵称），这样其他用户才能更好地认识你。',
        confirmText: '去设置',
        cancelText: '取消',
        success: (res) => {
          if (res.confirm) {
            wx.switchTab({
              url: '/pages/profile/profile'
            });
          }
        }
      });
      return;
    }

    // 跳转到创建挑战页面
    wx.navigateTo({
      url: `/pages/create/create?target=${encodeURIComponent(this.data.searchTarget)}`
    });
  },

  /**
   * 刷新热门挑战
   */
  refreshHotChallenges() {
    // 模拟刷新数据
    const newChallenges = [
      {
        id: 'challenge_004',
        tag: '科技',
        title: '连接 人工智能专家',
        description: '了解AI技术发展趋势，探索合作机会。',
        peopleCount: '2,156',
        statusIcon: '🔥',
        statusText: '热门',
        actionText: '去挑战'
      },
      {
        id: 'challenge_005',
        tag: '金融',
        title: '连接 投资经理',
        description: '学习投资理财知识，了解市场动态。',
        peopleCount: '1,892',
        statusIcon: '📈',
        statusText: '上升',
        actionText: '去挑战'
      },
      {
        id: 'challenge_006',
        tag: '医疗',
        title: '连接 医生',
        description: '了解医疗行业现状，获取健康建议。',
        peopleCount: '1,445',
        statusIcon: '🏥',
        statusText: '稳定',
        actionText: '去挑战'
      }
    ];

    this.setData({
      hotChallenges: newChallenges
    });

    wx.showToast({
      title: '已刷新',
      icon: 'success',
      duration: 1000
    });
  },

  /**
   * 获取用户信息
   */
  getUserProfile() {
    wx.getUserProfile({
      desc: '用于完善用户资料',
      success: (res) => {
        const userInfo = res.userInfo;
        this.setData({
          hasUserInfo: true
        });
        storage.set('userInfo', userInfo, true);
      },
      fail: (err) => {
        console.error('获取用户信息失败:', err);
        wx.showToast({
          title: '获取用户信息失败',
          icon: 'none'
        });
      }
    });
  },

  /**
   * 分享小程序
   */
  onShareAppMessage() {
    return {
      title: '浮络 - 用社交GPS直达你想认识的人',
      path: '/pages/index/index'
    };
  },

  /**
   * 分享到朋友圈
   */
  onShareTimeline() {
    return {
      title: '浮络 - 用社交GPS直达你想认识的人'
    };
  }
});
