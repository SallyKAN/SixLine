// pages/challenges/challenges.js
import { formatTime } from '../../utils/format.js';
import storage from '../../services/utils/storage.js';

Page({
  data: {
    challenges: [],
    filteredChallenges: [],
    currentFilter: 'all',
    allCount: 0,
    ongoingCount: 0,
    completedCount: 0,
    filterText: ''
  },

  onLoad() {
    this.loadChallenges();
  },

  onShow() {
    this.loadChallenges();
    // 更新tabBar状态
    if (typeof this.getTabBar === 'function' && this.getTabBar()) {
      this.getTabBar().setData({
        selected: 1
      });
    }
  },

  /**
   * 加载挑战列表
   */
  loadChallenges() {
    const challenges = storage.get('challenges', true) || [];
    
    const processedChallenges = challenges.map(challenge => {
      const statusText = this.getStatusText(challenge.status);
      
      return {
        ...challenge,
        statusText,
        createTime: formatTime(challenge.createTime, 'MM-DD HH:mm')
      };
    });

    this.setData({
      challenges: processedChallenges
    });

    this.updateFilterCounts();
    this.filterChallenges();
  },

  /**
   * 获取状态文本
   */
  getStatusText(status) {
    const statusMap = {
      'ongoing': '进行中',
      'completed': '已完成',
      'failed': '已失败'
    };
    return statusMap[status] || '未知';
  },

  /**
   * 更新筛选计数
   */
  updateFilterCounts() {
    const challenges = this.data.challenges;
    const allCount = challenges.length;
    const ongoingCount = challenges.filter(c => c.status === 'ongoing').length;
    const completedCount = challenges.filter(c => c.status === 'completed').length;

    this.setData({
      allCount,
      ongoingCount,
      completedCount
    });
  },

  /**
   * 筛选挑战
   */
  filterChallenges() {
    const { challenges, currentFilter } = this.data;
    let filteredChallenges = [];
    let filterText = '';

    switch (currentFilter) {
      case 'all':
        filteredChallenges = challenges;
        filterText = '';
        break;
      case 'ongoing':
        filteredChallenges = challenges.filter(c => c.status === 'ongoing');
        filterText = '进行中';
        break;
      case 'completed':
        filteredChallenges = challenges.filter(c => c.status === 'completed');
        filterText = '已完成';
        break;
    }

    this.setData({
      filteredChallenges,
      filterText
    });
  },

  /**
   * 切换筛选
   */
  switchFilter(e) {
    const filter = e.currentTarget.dataset.filter;
    this.setData({
      currentFilter: filter
    });
    this.filterChallenges();
  },

  /**
   * 查看挑战详情
   */
  viewChallenge(e) {
    const challengeId = e.currentTarget.dataset.id;
    wx.navigateTo({
      url: `/pages/challenge/challenge?id=${challengeId}`
    });
  },

  /**
   * 继续挑战
   */
  continueChallenge(e) {
    const challengeId = e.currentTarget.dataset.id;
    wx.navigateTo({
      url: `/pages/share/share?id=${challengeId}`
    });
  },

  /**
   * 分享挑战
   */
  shareChallenge(e) {
    const challengeId = e.currentTarget.dataset.id;
    wx.navigateTo({
      url: `/pages/share/share?id=${challengeId}`
    });
  }
}); 