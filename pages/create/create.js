// pages/create/create.js
import { createNewChallenge } from '../../utils/mock-data.js';
import storage from '../../services/utils/storage.js';

Page({
  data: {
    target: '',
    description: '',
    hotTags: [
      { id: 'tech', name: '科技', selected: false },
      { id: 'business', name: '商业', selected: false },
      { id: 'education', name: '教育', selected: false },
      { id: 'medical', name: '医疗', selected: false },
      { id: 'government', name: '政府', selected: false },
      { id: 'entertainment', name: '娱乐', selected: false },
      { id: 'sports', name: '体育', selected: false },
      { id: 'art', name: '艺术', selected: false }
    ],
    difficulty: null,
    tips: [
      "💡 试试连接你梦想公司的CEO",
      "🎯 挑战连接你偶像的助理",
      "🌍 尝试跨国连接，比如硅谷工程师",
      "🎓 连接你想去的大学教授"
    ]
  },

  onLoad(options) {
    // 接收从首页传递的目标参数
    if (options.target) {
      this.setData({
        target: decodeURIComponent(options.target)
      });
      this.analyzeDifficulty();
    }
    
    // 随机显示提示
    this.shuffleTips();
  },

  /**
   * 目标输入
   */
  onTargetInput(e) {
    const target = e.detail.value;
    this.setData({
      target: target
    });
    this.analyzeDifficulty();
  },

  /**
   * 描述输入
   */
  onDescriptionInput(e) {
    this.setData({
      description: e.detail.value
    });
  },

  /**
   * 选择标签
   */
  selectTag(e) {
    const tagId = e.currentTarget.dataset.id;
    const hotTags = this.data.hotTags.map(function(tag) {
      if (tag.id === tagId) {
        tag.selected = !tag.selected;
      }
      return tag;
    });
    
    this.setData({
      hotTags: hotTags
    });
  },

  /**
   * 分析难度
   */
  analyzeDifficulty() {
    const target = this.data.target.toLowerCase();
    let difficulty = null;
    
    if (target.includes('ceo') || target.includes('总裁') || target.includes('董事长')) {
      difficulty = {
        level: 'hard',
        text: '困难',
        stars: 5,
        description: 'CEO级别人物通常需要多层关系才能接触到'
      };
    } else if (target.includes('工程师') || target.includes('程序员') || target.includes('开发')) {
      difficulty = {
        level: 'medium',
        text: '中等',
        stars: 3,
        description: '技术人员相对容易通过专业社群找到'
      };
    } else if (target.includes('学生') || target.includes('同学')) {
      difficulty = {
        level: 'easy',
        text: '简单',
        stars: 2,
        description: '学生群体联系相对密切，容易建立连接'
      };
    } else if (target.includes('明星') || target.includes('演员') || target.includes('网红')) {
      difficulty = {
        level: 'hard',
        text: '困难',
        stars: 4,
        description: '公众人物通常有经纪人等中介，需要特殊渠道'
      };
    } else {
      difficulty = {
        level: 'medium',
        text: '中等',
        stars: 3,
        description: '需要通过社交网络逐步建立连接'
      };
    }
    
    this.setData({
      difficulty: difficulty
    });
  },

  /**
   * 随机排列提示
   */
  shuffleTips() {
    const tips = [...this.data.tips];
    for (let i = tips.length - 1; i > 0; i--) {
      const j = Math.floor(Math.random() * (i + 1));
      [tips[i], tips[j]] = [tips[j], tips[i]];
    }
    
    this.setData({
      tips: tips.slice(0, 3) // 只显示3个提示
    });
  },

  /**
   * 取消
   */
  cancel() {
    wx.navigateBack();
  },

  /**
   * 创建挑战
   */
  createChallenge() {
    if (!this.data.target.trim()) {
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

    // 获取选中的标签
    const selectedTags = [];
    this.data.hotTags.forEach(function(tag) {
      if (tag.selected) {
        selectedTags.push(tag.name);
      }
    });

    try {
      const newChallenge = createNewChallenge(
        this.data.target, 
        this.data.description,
        selectedTags,
        this.data.difficulty
      );
      
      wx.showToast({
        title: '挑战创建成功',
        icon: 'success'
      });

      // 跳转到分享页面，而不是在创建页面显示分享弹窗
      setTimeout(() => {
        wx.redirectTo({
          url: `/pages/share/share?id=${newChallenge.id}`
        });
      }, 1500);

    } catch (error) {
      wx.showToast({
        title: '创建失败，请重试',
        icon: 'none'
      });
    }
  }
});