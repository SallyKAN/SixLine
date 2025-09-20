import request from '../utils/request.js';
import { API_URLS } from '../constants/api.js';

/**
 * 用户相关API服务
 */
class UserService {
  /**
   * 用户登录
   * @param {Object} data 登录数据
   * @returns {Promise}
   */
  login(data) {
    return request.post(API_URLS.USER.LOGIN, data);
  }

  /**
   * 用户登出
   * @returns {Promise}
   */
  logout() {
    return request.post(API_URLS.USER.LOGOUT);
  }

  /**
   * 获取用户信息
   * @returns {Promise}
   */
  getUserInfo() {
    return request.get(API_URLS.USER.INFO);
  }

  /**
   * 更新用户信息
   * @param {Object} data 用户数据
   * @returns {Promise}
   */
  updateUserInfo(data) {
    return request.put(API_URLS.USER.UPDATE, data);
  }

  /**
   * 微信登录
   * @returns {Promise}
   */
  wxLogin() {
    return new Promise((resolve, reject) => {
      wx.login({
        success: (res) => {
          if (res.code) {
            // 发送 res.code 到后台换取 openId, sessionKey, unionId
            this.login({ code: res.code })
              .then(resolve)
              .catch(reject);
          } else {
            reject(new Error('微信登录失败'));
          }
        },
        fail: reject
      });
    });
  }

  /**
   * 获取用户授权信息
   * @returns {Promise}
   */
  getUserProfile() {
    return new Promise((resolve, reject) => {
      wx.getUserProfile({
        desc: '用于完善用户资料',
        success: resolve,
        fail: reject
      });
    });
  }
}

// 创建实例
const userService = new UserService();

export default userService; 