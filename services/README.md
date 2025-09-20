# Services 目录

这个目录用于存放服务层代码，包括API调用、数据处理等。

## 目录结构
```
services/
├── api/             # API接口
│   ├── user.js      # 用户相关接口
│   ├── product.js   # 商品相关接口
│   └── order.js     # 订单相关接口
├── utils/           # 服务层工具
│   ├── request.js   # 请求封装
│   └── storage.js   # 存储封装
├── constants/       # 常量定义
│   └── api.js       # API常量
└── README.md        # 说明文档
```

## 开发规范
1. 按业务模块划分文件
2. 统一使用request.js进行网络请求
3. 所有API接口都要有错误处理
4. 使用Promise或async/await处理异步 