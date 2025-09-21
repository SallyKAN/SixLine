# 云数据库设计

## 集合结构

### 1. users（用户信息）
```javascript
{
  _id: "auto_generated_id",
  _openid: "user_openid",          // 微信用户唯一标识
  nickName: "用户昵称",
  avatarUrl: "头像URL",
  createTime: 1640995200000,       // 创建时间戳
  lastLoginTime: 1640995200000,    // 最后登录时间
  hasWechatAuth: true,             // 是否已授权微信信息
  profile: {                       // 扩展信息
    connectionValue: 0,            // 人脉值
    challengesCreated: 0,          // 创建的挑战数
    challengesJoined: 0            // 参与的挑战数
  }
}
```

### 2. challenges（挑战信息）
```javascript
{
  _id: "auto_generated_id",
  challengeId: "challenge_1640995200000", // 业务ID，用于分享链接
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
  creator: "user_openid",          // 创建者openid
  creatorInfo: {                   // 创建者信息快照
    nickName: "创建者昵称",
    avatarUrl: "头像URL"
  },
  status: "ongoing",               // ongoing, completed, failed, cancelled
  steps: 2,                        // 当前步数
  maxSteps: 6,                     // 最大步数
  createTime: 1640995200000,
  updateTime: 1640995200000,
  completedTime: null,             // 完成时间
  participants: [                  // 参与者列表
    {
      userId: "user_openid",
      nickName: "参与者昵称",
      avatarUrl: "头像URL",
      joinTime: 1640995200000,
      isCreator: true
    }
  ],
  shareCount: 0,                   // 分享次数
  viewCount: 0                     // 查看次数
}
```

### 3. shares（分享记录）
```javascript
{
  _id: "auto_generated_id",
  challengeId: "challenge_1640995200000",
  sharerId: "user_openid",         // 分享者openid
  shareType: "wechat",             // wechat, moments, save
  shareTime: 1640995200000,
  clickCount: 0,                   // 点击次数
  joinCount: 0                     // 通过此分享加入的人数
}
```

### 4. participations（参与记录）
```javascript
{
  _id: "auto_generated_id",
  challengeId: "challenge_1640995200000",
  userId: "user_openid",
  joinTime: 1640995200000,
  invitedBy: "inviter_openid",     // 邀请人openid
  shareId: "share_record_id"       // 对应的分享记录ID
}
```

## 索引设计
- challenges: challengeId, creator, status, createTime
- participations: challengeId, userId, joinTime
- shares: challengeId, sharerId, shareTime
- users: _openid, createTime
