import { API_CONFIG, HTTP_STATUS } from '../constants/api.js';

/**
 * 网络请求封装
 */
class Request {
  constructor() {
    // 根据环境选择配置
    this.config = API_CONFIG.DEV; // 可以根据需要切换环境
    this.baseURL = this.config.BASE_URL;
    this.timeout = this.config.TIMEOUT;
  }

  /**
   * 发起请求
   * @param {Object} options 请求配置
   * @returns {Promise}
   */
  request(options) {
    const { url, method = 'GET', data = {}, header = {} } = options;
    
    return new Promise((resolve, reject) => {
      wx.request({
        url: this.baseURL + url,
        method: method.toUpperCase(),
        data,
        header: {
          'Content-Type': 'application/json',
          ...header
        },
        timeout: this.timeout,
        success: (res) => {
          this.handleSuccess(res, resolve, reject);
        },
        fail: (err) => {
          this.handleError(err, reject);
        }
      });
    });
  }

  /**
   * 处理成功响应
   */
  handleSuccess(res, resolve, reject) {
    const { statusCode, data } = res;
    
    if (statusCode === HTTP_STATUS.SUCCESS) {
      if (data.code === 0) {
        resolve(data);
      } else {
        reject(new Error(data.message || '请求失败'));
      }
    } else {
      reject(new Error(`HTTP错误: ${statusCode}`));
    }
  }

  /**
   * 处理错误响应
   */
  handleError(err, reject) {
    console.error('请求失败:', err);
    reject(new Error('网络请求失败'));
  }

  /**
   * GET请求
   */
  get(url, data = {}, header = {}) {
    return this.request({ url, method: 'GET', data, header });
  }

  /**
   * POST请求
   */
  post(url, data = {}, header = {}) {
    return this.request({ url, method: 'POST', data, header });
  }

  /**
   * PUT请求
   */
  put(url, data = {}, header = {}) {
    return this.request({ url, method: 'PUT', data, header });
  }

  /**
   * DELETE请求
   */
  delete(url, data = {}, header = {}) {
    return this.request({ url, method: 'DELETE', data, header });
  }
}

// 创建实例
const request = new Request();

export default request; 