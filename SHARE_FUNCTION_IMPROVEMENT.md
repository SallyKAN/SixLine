# 分享功能改进说明

根据[微信小程序API文档](https://developers.weixin.qq.com/miniprogram/dev/reference/api/Page.html#onShareAppMessage-Object-object)，我们对分享功能进行了改进，使其更加符合微信小程序的标准实现。

## 主要改进

### 1. 动态分享数据支持

**问题**：原来的分享逻辑只是提示用户点击右上角，没有设置具体的分享内容。

**改进**：
- 添加了`shareData`数据字段，用于存储动态分享内容
- 在点击"分享给好友"时，设置具体的分享标题和路径
- 通过`onShareAppMessage`回调返回动态设置的分享数据

### 2. 分享流程优化

**原来的流程**：
1. 用户点击"分享给好友"
2. 显示"点击右上角分享"提示
3. 用户需要手动点击右上角菜单
4. 使用默认的分享内容

**改进后的流程**：
1. 用户点击"分享给好友"
2. 自动设置分享内容（标题、路径）
3. 显示"点击右上角分享"提示
4. 用户点击右上角菜单时，使用预设的分享内容

### 3. 代码实现

#### 分享数据设置
```javascript
// 设置分享数据
this.setData({
  shareData: {
    title: `我正在挑战连接${challenge.target}，快来帮我一起完成挑战！`,
    path: `/pages/share/share?id=${challenge.id}`
  }
});
```

#### 分享菜单显示
```javascript
// 显示分享菜单
wx.showShareMenu({
  withShareTicket: true,
  menus: ['shareAppMessage']
});
```

#### 分享回调处理
```javascript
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
  // ... 默认分享逻辑
}
```

## 功能特点

### 1. 个性化分享内容
- 分享标题包含具体的挑战目标
- 分享路径指向具体的挑战页面
- 支持通过URL参数传递挑战ID

### 2. 兼容性处理
- 如果没有设置动态分享数据，使用默认分享内容
- 分享数据使用后自动清除，避免影响后续分享
- 支持分享到好友和群组

### 3. 用户体验优化
- 保持原有的"点击右上角分享"提示
- 分享内容更加个性化，提高分享效果
- 支持点击分享卡片直接跳转到小程序

## 修改的文件

### 1. `pages/create/create.js`
- 添加`shareData`数据字段
- 修改`shareToFriend`和`shareToGroup`方法
- 优化`onShareAppMessage`回调

### 2. `pages/share/share.js`
- 添加`shareData`数据字段
- 修改`shareToFriend`和`shareToGroup`方法
- 优化`onShareAppMessage`回调

## 分享效果

### 分享卡片内容
- **标题**：`我正在挑战连接[目标]，快来帮我一起完成挑战！`
- **路径**：`/pages/share/share?id=[挑战ID]`
- **图片**：使用微信默认分享图片

### 点击分享卡片
- 直接跳转到小程序
- 打开分享页面
- 显示具体的挑战信息
- 支持继续分享或参与挑战

## 技术要点

1. **动态数据设置**：通过`setData`设置分享数据
2. **菜单显示**：使用`wx.showShareMenu`显示分享菜单
3. **回调处理**：在`onShareAppMessage`中返回动态数据
4. **数据清理**：分享后清除动态数据，避免影响后续分享

这样的实现方式完全符合微信小程序的API规范，提供了更好的用户体验和分享效果。 