// API基础配置
export const API_CONFIG = {
  // 开发环境
  DEV: {
    BASE_URL: 'https://api-dev.example.com',
    TIMEOUT: 10000
  },
  // 生产环境
  PROD: {
    BASE_URL: 'https://api.example.com',
    TIMEOUT: 10000
  }
};

// API接口路径
export const API_URLS = {
  // 用户相关
  USER: {
    LOGIN: '/user/login',
    LOGOUT: '/user/logout',
    INFO: '/user/info',
    UPDATE: '/user/update'
  },
  
  // 商品相关
  PRODUCT: {
    LIST: '/product/list',
    DETAIL: '/product/detail',
    SEARCH: '/product/search'
  },
  
  // 订单相关
  ORDER: {
    CREATE: '/order/create',
    LIST: '/order/list',
    DETAIL: '/order/detail',
    CANCEL: '/order/cancel'
  }
};

// HTTP状态码
export const HTTP_STATUS = {
  SUCCESS: 200,
  CREATED: 201,
  BAD_REQUEST: 400,
  UNAUTHORIZED: 401,
  FORBIDDEN: 403,
  NOT_FOUND: 404,
  SERVER_ERROR: 500
}; 