# Components 目录

这个目录用于存放自定义组件。

## 目录结构
```
components/
├── common/          # 通用组件
│   ├── button/      # 按钮组件
│   ├── modal/       # 弹窗组件
│   └── loading/     # 加载组件
├── business/        # 业务组件
│   ├── product-card/    # 商品卡片
│   └── user-info/       # 用户信息
└── README.md       # 说明文档
```

## 组件开发规范
1. 每个组件一个独立文件夹
2. 组件文件夹包含：.js、.wxml、.wxss、.json 文件
3. 组件命名采用 kebab-case 格式
4. 组件要有完整的文档说明 