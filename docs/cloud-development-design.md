# 浮络挑战小程序 - 云开发设计文档

## 📋 项目概述

基于微信云开发的社交挑战小程序，实现"六度分隔理论"验证功能。用户可以发起连接挑战，通过社交网络寻找特定目标人群。

## 🏗️ 系统架构

```
前端小程序
    ↓
微信云开发环境
    ├── 云函数 (业务逻辑)
    ├── 云数据库 (数据存储)
    └── 云存储 (文件管理)
```

## 🗄️ 数据库设计

### 核心集合结构

#### 1. challenges (挑战集合)
```javascript
{
  _id: "auto_generated_id",
  challengeId: "challenge_1640995200000",     // 业务ID
  title: "连接NASA工程师",
  target: "NASA工程师",
  description: "我想联系一位在NASA工作的工程师",
  tags: ["科技", "航空"],
  difficulty: {
    level: "very-hard",
    text: "极难", 
    stars: 5,
    description: "跨国或特殊领域，挑战极大"
  },
  creator: "user_openid",                    // 创建者openid
  creatorInfo: {
    nickName: "创建者昵称",
    avatarUrl: "头像URL"
  },
  status: "ongoing",                         // ongoing, completed, failed
  steps: 2,                                  // 当前步数
  maxSteps: 6,                              // 最大步数
  createTime: 1640995200000,
  updateTime: 1640995200000,
  participants: [                           // 参与者数组
    {
      userId: "user_openid",
      nickName: "参与者昵称", 
      avatarUrl: "头像URL",
      joinTime: 1640995200000,
      isCreator: true
    }
  ],
  shareCount: 0,                           // 分享次数
  viewCount: 0,                            // 查看次数
  isPublic: true,                          // 是否公开
  completedBy: null,                       // 完成者信息
  completedTime: null                      // 完成时间
}
```

#### 2. users (用户集合)
```javascript
{
  _id: "auto_generated_id",
  _openid: "user_openid",
  nickName: "用户昵称",
  avatarUrl: "头像URL", 
  createTime: 1640995200000,
  lastLoginTime: 1640995200000,
  profile: {
    connectionValue: 0,                    // 人脉值
    challengesCreated: 0,                  // 创建的挑战数
    challengesJoined: 0,                   // 参与的挑战数
    successRate: 0,                        // 成功率
    level: 1,                              // 用户等级
    points: 0                              // 积分
  },
  settings: {
    allowNotification: true,
    isPublicProfile: true
  }
}
```

#### 3. participations (参与记录)
```javascript
{
  _id: "auto_generated_id",
  challengeId: "challenge_1640995200000",
  userId: "user_openid", 
  joinTime: 1640995200000,
  invitedBy: "inviter_openid",
  shareId: "share_record_id",
  role: "participant",                     // participant, target, connector
  connectionPath: ["step1", "step2"]       // 连接路径
}
```

#### 4. shares (分享记录)
```javascript
{
  _id: "auto_generated_id",
  challengeId: "challenge_1640995200000",
  sharerId: "user_openid",
  shareType: "wechat",                     // wechat, moments, save
  shareTime: 1640995200000,
  clickCount: 0,
  joinCount: 0,
  shareContent: {
    title: "分享标题",
    path: "分享路径"
  }
}
```

## ⚡ 云函数设计

### 1. challenges (挑战管理) - 已实现 ✅
**功能：** 挑战的CRUD操作
- `create` - 创建挑战
- `get` - 获取挑战详情  
- `join` - 参与挑战
- `list` - 获取挑战列表
- `update` - 更新挑战状态
- `complete` - 完成挑战

### 2. users (用户管理) - 待实现 🚧
**功能：** 用户信息管理
- `register` - 用户注册/更新信息
- `getProfile` - 获取用户资料
- `updateProfile` - 更新用户资料  
- `getStats` - 获取用户统计
- `updateLevel` - 更新用户等级
- `getLeaderboard` - 获取排行榜

### 3. analytics (数据分析) - 待实现 📊
**功能：** 数据统计分析
- `getChallengeStats` - 挑战统计
- `getUserBehavior` - 用户行为分析
- `getConnectionAnalysis` - 连接分析
- `getPopularTargets` - 热门目标分析

### 4. notifications (通知管理) - 待实现 🔔
**功能：** 消息通知
- `sendJoinNotification` - 参与通知
- `sendCompleteNotification` - 完成通知
- `sendInviteNotification` - 邀请通知
- `getUserNotifications` - 获取用户通知

### 5. admin (管理功能) - 待实现 🛠️
**功能：** 后台管理
- `getChallengeList` - 管理员获取挑战列表
- `moderateChallenge` - 审核挑战
- `getUserList` - 获取用户列表
- `getSystemStats` - 系统统计

## 🔐 权限设计

### 数据库权限
- **challenges集合：** 仅创建者可读写
- **users集合：** 仅创建者可读写  
- **participations集合：** 仅创建者可读写
- **shares集合：** 仅创建者可读写

### 云函数权限
- 所有云函数通过openid验证用户身份
- 管理员功能需要额外权限验证
- 敏感操作需要二次验证

## 📱 前端集成

### API调用规范
```javascript
// 统一调用格式
const result = await wx.cloud.callFunction({
  name: 'functionName',
  data: {
    action: 'actionName',
    data: { /* 参数 */ }
  }
});

// 统一返回格式
{
  success: true/false,
  data: { /* 数据 */ },
  error: "错误信息",
  code: "错误码"
}
```

### 错误处理
- 网络错误：显示重试选项
- 权限错误：引导用户登录
- 业务错误：显示具体错误信息
- 未知错误：记录日志并显示通用错误

### 本地缓存策略
- 挑战列表：缓存30分钟
- 用户信息：缓存1小时
- 挑战详情：实时获取
- 统计数据：缓存10分钟

## 🚀 性能优化

### 数据库优化
- 创建必要索引
- 分页查询大数据集
- 使用聚合查询统计数据
- 定期清理过期数据

### 云函数优化  
- 复用数据库连接
- 缓存热点数据
- 异步处理非关键操作
- 控制并发数量

### 前端优化
- 懒加载非关键数据
- 图片压缩和缓存
- 减少不必要的云函数调用
- 使用骨架屏提升体验

## 🔄 数据同步

### 实时同步场景
- 挑战参与状态更新
- 新参与者加入通知
- 挑战完成状态

### 离线支持
- 本地存储关键数据
- 网络恢复后自动同步
- 冲突解决策略

## 📈 监控告警

### 关键指标
- 云函数调用量和耗时
- 数据库读写量
- 用户活跃度
- 错误率

### 告警规则
- 云函数错误率 > 5%
- 数据库响应时间 > 3s
- 用户流失率异常
- 存储空间不足

## 🛡️ 安全策略

### 数据安全
- 敏感信息加密存储
- 用户数据脱敏处理
- 定期数据备份
- 访问日志记录

### 业务安全
- 防刷机制
- 内容审核
- 用户举报处理
- 黑名单管理

---

*文档版本：v1.0*  
*更新时间：2024-09-20*  
*负责人：AI Assistant*
