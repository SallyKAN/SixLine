// pages/create/create.js
import { createNewChallenge } from '../../utils/mock-data.js';
import storage from '../../services/utils/storage.js';
import ShareCardGenerator from '../../utils/share-card-generator.js';

const app = getApp();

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
    newChallenge: null,
    showShareModal: false,
    shareData: null,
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
  async createChallenge() {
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
      // 使用云开发创建挑战
      wx.showLoading({ title: '创建中...' });
      
      const result = await wx.cloud.callFunction({
        name: 'challenges',
        data: {
          action: 'create',
          data: {
            target: this.data.target,
            description: this.data.description,
            tags: selectedTags,
            difficulty: this.data.difficulty,
            creatorName: app.globalData.userInfo?.nickName || '匿名用户',
            creatorAvatar: app.globalData.userInfo?.avatarUrl || ''
          }
        }
      });
      
      wx.hideLoading();
      
      if (result.result.success) {
        const newChallenge = result.result.data;
        
        wx.showToast({
          title: '挑战创建成功',
          icon: 'success'
        });

        // 保存新创建的挑战信息，用于分享
        this.setData({
          newChallenge: newChallenge
        });

        // 立即设置分享数据，这样 open-type="share" 就能直接使用
        this.setShareDataForDirectShare(newChallenge);

        // 延迟显示分享弹窗
        setTimeout(() => {
          this.showShareModal();
        }, 1500);
      } else {
        throw new Error(result.result.error);
      }

    } catch (error) {
      wx.hideLoading();
      console.error('创建挑战失败:', error);
      
      // 显示更详细的错误信息
      let errorMessage = '创建失败，请重试';
      if (error.message && error.message.includes('Failed to fetch')) {
        errorMessage = '网络连接失败，请检查云开发配置';
      } else if (error.message) {
        errorMessage = error.message;
      }
      
      wx.showToast({
        title: errorMessage,
        icon: 'none',
        duration: 3000
      });
    }
  },

  /**
   * 本地创建挑战（备用方案）
   */
  createLocalChallenge(selectedTags) {
    const challengeId = 'challenge_' + Date.now();
    const now = Date.now();
    
    const challenge = {
      challengeId,
      target: this.data.target,
      description: this.data.description,
      tags: selectedTags,
      difficulty: this.data.difficulty,
      creator: 'local_user',
      creatorInfo: {
        nickName: app.globalData.userInfo?.nickName || '匿名用户',
        avatarUrl: app.globalData.userInfo?.avatarUrl || ''
      },
      status: 'ongoing',
      steps: 0,
      createTime: now,
      updateTime: now,
      participants: [{
        userId: 'local_user',
        nickName: app.globalData.userInfo?.nickName || '匿名用户',
        avatarUrl: app.globalData.userInfo?.avatarUrl || '',
        joinTime: now,
        isCreator: true
      }],
      shareCount: 0,
      viewCount: 0
    };
    
    // 保存到本地存储
    const challenges = storage.get('localChallenges', true) || [];
    challenges.unshift(challenge);
    storage.set('localChallenges', challenges, true);
    
    return {
      success: true,
      data: challenge
    };
  },

  /**
   * 设置直接分享数据
   */
  setShareDataForDirectShare(challenge) {
    console.log('=== 设置直接分享数据 ===');
    console.log('挑战数据:', challenge);
    
    const sharePath = `pages/challenge/challenge?id=${challenge.challengeId || challenge.id}`;
    
    console.log('分享路径:', sharePath);
    console.log('分享标题:', `我正在挑战连接${challenge.target}，快来帮我一起完成挑战！`);
    
    // 设置分享数据到页面数据中
    this.setData({
      shareData: {
        title: `我正在挑战连接${challenge.target}，快来帮我一起完成挑战！`,
        path: sharePath
      }
    });
    
    console.log('直接分享数据设置完成');
  },

  /**
   * 显示分享模态框
   */
  showShareModal() {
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
    console.log('handleSetShareData被调用，原始分享数据:', shareData);
    
    // 先生成分享卡片图片
    this.generateShareCard().then(imagePath => {
      console.log('分享卡片生成成功，准备上传到云存储，图片路径:', imagePath);
      
      // 直接尝试上传图片到云存储
      const cloudPath = `shareImages/${Date.now()}_${Math.random().toString(36).substr(2, 9)}.png`;
      console.log('准备上传图片到云存储，路径:', cloudPath);
      
      wx.cloud.uploadFile({
          cloudPath: cloudPath,
          filePath: imagePath,
          success: (uploadRes) => {
            console.log('图片上传到云存储成功:', uploadRes);
          
          // 获取图片的临时链接
          wx.cloud.getTempFileURL({
            fileList: [uploadRes.fileID],
            success: (urlRes) => {
              const tempFileURL = urlRes.fileList[0].tempFileURL;
              console.log('获取云存储图片链接成功:', tempFileURL);
              
              // 检查链接格式
              console.log('链接格式检查:', {
                startsWithHttp: tempFileURL.startsWith('http'),
                endsWithPng: tempFileURL.endsWith('.png'),
                length: tempFileURL.length
              });
              
              // 设置分享数据
              const finalShareData = {
                ...shareData,
                imageUrl: tempFileURL
              };
              console.log('最终分享数据:', finalShareData);
              
              // 直接设置分享数据并触发分享
              this.setData({
                shareData: finalShareData
              });
              
              // 延迟一下确保数据设置完成
              setTimeout(() => {
                // 显示分享菜单
                wx.showShareMenu({
                  withShareTicket: true,
                  menus: ['shareAppMessage'],
                  success: () => {
                    console.log('分享菜单显示成功');
                  },
                  fail: (error) => {
                    console.error('分享菜单显示失败:', error);
                  }
                });
                
                wx.showToast({
                  title: '分享数据已准备，点击右上角分享',
                  icon: 'none',
                  duration: 3000
                });
              }, 300);
            },
            fail: (urlError) => {
              console.error('获取云存储图片链接失败:', urlError);
              // 如果获取链接失败，使用临时路径作为备用
              const finalShareData = {
                ...shareData,
                imageUrl: imagePath
              };
              console.log('使用临时路径的分享数据:', finalShareData);
              
              this.setData({
                shareData: finalShareData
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
            }
          });
        },
        fail: (uploadError) => {
          console.error('上传图片到云存储失败:', uploadError);
          // 如果上传失败，使用临时路径作为备用
          const finalShareData = {
            ...shareData,
            imageUrl: imagePath
          };
          console.log('使用临时路径的分享数据:', finalShareData);
          
          this.setData({
            shareData: finalShareData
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
        }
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
   * 分享到朋友圈
   */
  shareToMoments(challenge) {
    wx.showToast({
      title: '朋友圈分享功能开发中',
      icon: 'none'
    });
  },

  /**
   * 保存分享图片
   */
  saveShareImage(challenge) {
    wx.showToast({
      title: '保存图片功能开发中',
      icon: 'none'
    });
  },

  /**
   * 测试云存储访问权限
   */
  testCloudStorageAccess() {
    return new Promise((resolve, reject) => {
      console.log('开始测试云存储访问权限...');
      
      // 检查云开发是否已初始化
      if (!wx.cloud) {
        console.error('云开发未初始化');
        reject(new Error('云开发未初始化'));
        return;
      }
      
      // 直接尝试上传一个测试文件来验证云存储权限
      const testData = 'test content for cloud storage access';
      const testPath = `test/${Date.now()}.txt`;
      
      wx.cloud.uploadFile({
        cloudPath: testPath,
        filePath: testData,
        success: (res) => {
          console.log('云存储访问测试成功:', res);
          // 测试成功后删除测试文件
          wx.cloud.deleteFile({
            fileList: [res.fileID],
            success: () => {
              console.log('测试文件已清理');
            }
          });
          resolve(res);
        },
        fail: (error) => {
          console.error('云存储访问测试失败:', error);
          reject(error);
        }
      });
    });
  },

  /**
   * 生成分享卡片
   */
  generateShareCard() {
    return new Promise(async (resolve, reject) => {
      try {
        console.log('开始生成分享卡片，挑战数据:', this.data.newChallenge);
        
        // 等待一小段时间确保canvas完全加载
        await new Promise(resolve => setTimeout(resolve, 500));
        
        const generator = new ShareCardGenerator();
        const imagePath = await generator.generateShareCard(this.data.newChallenge);
        console.log('分享卡片生成成功，路径:', imagePath);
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
    console.log('onShareAppMessage被调用，当前shareData:', this.data.shareData);
    
    // 如果有动态设置的分享数据，使用它
    if (this.data.shareData) {
      const shareData = this.data.shareData;
      console.log('使用动态分享数据:', shareData);
      
      // 如果有自定义图片，先生成分享卡片
      if (this.data.newChallenge && !shareData.imageUrl) {
        console.log('开始生成分享卡片图片...');
        
        // 生成分享卡片并返回Promise
        return this.generateShareCard().then(imagePath => {
          console.log('分享卡片生成成功，路径:', imagePath);
          
          // 上传到云存储
          const cloudPath = `shareImages/${Date.now()}_${Math.random().toString(36).substr(2, 9)}.png`;
          
          return new Promise((resolve, reject) => {
            wx.cloud.uploadFile({
              cloudPath: cloudPath,
              filePath: imagePath,
              success: (uploadRes) => {
                console.log('图片上传到云存储成功:', uploadRes);
                
                // 获取图片的临时链接
                wx.cloud.getTempFileURL({
                  fileList: [uploadRes.fileID],
                  success: (urlRes) => {
                    const tempFileURL = urlRes.fileList[0].tempFileURL;
                    console.log('获取云存储图片链接成功:', tempFileURL);
                    
                    const finalShareData = {
                      ...shareData,
                      imageUrl: tempFileURL
                    };
                    
                    console.log('最终分享数据（包含图片）:', finalShareData);
                    resolve(finalShareData);
                  },
                  fail: (urlError) => {
                    console.error('获取云存储图片链接失败:', urlError);
                    // 如果获取链接失败，使用临时路径
                    const finalShareData = {
                      ...shareData,
                      imageUrl: imagePath
                    };
                    resolve(finalShareData);
                  }
                });
              },
              fail: (uploadError) => {
                console.error('图片上传失败:', uploadError);
                // 如果上传失败，使用临时路径
                const finalShareData = {
                  ...shareData,
                  imageUrl: imagePath
                };
                resolve(finalShareData);
              }
            });
          });
        }).catch(error => {
          console.error('生成分享卡片失败:', error);
          // 如果生成失败，返回基本分享数据
          return shareData;
        });
      }
      
      // 验证分享数据
      console.log('分享数据验证:', {
        hasTitle: !!shareData.title,
        hasPath: !!shareData.path,
        hasImageUrl: !!shareData.imageUrl,
        imageUrlType: typeof shareData.imageUrl,
        imageUrlLength: shareData.imageUrl ? shareData.imageUrl.length : 0
      });
      
      // 延迟清除分享数据，确保分享完成
      setTimeout(() => {
        this.setData({
          shareData: null
        });
      }, 2000);
      return shareData;
    }
    
    // 如果没有动态分享数据，使用默认数据
    console.log('使用默认分享数据');
    return {
      title: '浮络 - 发起连接挑战，验证浮络理论',
      path: '/pages/index/index'
    };
  }
});