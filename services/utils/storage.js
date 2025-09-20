/**
 * 本地存储封装
 */
class Storage {
  /**
   * 设置存储
   * @param {string} key 键名
   * @param {any} value 值
   * @param {boolean} sync 是否同步存储
   */
  set(key, value, sync = false) {
    try {
      const data = JSON.stringify(value);
      if (sync) {
        wx.setStorageSync(key, data);
      } else {
        wx.setStorage({
          key,
          data
        });
      }
      return true;
    } catch (error) {
      console.error('存储失败:', error);
      return false;
    }
  }

  /**
   * 获取存储
   * @param {string} key 键名
   * @param {boolean} sync 是否同步获取
   * @returns {any}
   */
  get(key, sync = false) {
    try {
      if (sync) {
        const data = wx.getStorageSync(key);
        return data ? JSON.parse(data) : null;
      } else {
        return new Promise((resolve) => {
          wx.getStorage({
            key,
            success: (res) => {
              resolve(JSON.parse(res.data));
            },
            fail: () => {
              resolve(null);
            }
          });
        });
      }
    } catch (error) {
      console.error('获取存储失败:', error);
      return sync ? null : Promise.resolve(null);
    }
  }

  /**
   * 删除存储
   * @param {string} key 键名
   * @param {boolean} sync 是否同步删除
   */
  remove(key, sync = false) {
    try {
      if (sync) {
        wx.removeStorageSync(key);
      } else {
        wx.removeStorage({ key });
      }
      return true;
    } catch (error) {
      console.error('删除存储失败:', error);
      return false;
    }
  }

  /**
   * 清空所有存储
   * @param {boolean} sync 是否同步清空
   */
  clear(sync = false) {
    try {
      if (sync) {
        wx.clearStorageSync();
      } else {
        wx.clearStorage();
      }
      return true;
    } catch (error) {
      console.error('清空存储失败:', error);
      return false;
    }
  }

  /**
   * 获取存储信息
   * @param {boolean} sync 是否同步获取
   * @returns {Object}
   */
  getInfo(sync = false) {
    try {
      if (sync) {
        return wx.getStorageInfoSync();
      } else {
        return new Promise((resolve) => {
          wx.getStorageInfo({
            success: resolve,
            fail: () => resolve(null)
          });
        });
      }
    } catch (error) {
      console.error('获取存储信息失败:', error);
      return sync ? null : Promise.resolve(null);
    }
  }

  /**
   * 检查键是否存在
   * @param {string} key 键名
   * @returns {boolean}
   */
  has(key) {
    try {
      const info = wx.getStorageInfoSync();
      return info.keys.includes(key);
    } catch (error) {
      return false;
    }
  }
}

// 创建实例
const storage = new Storage();

export default storage; 