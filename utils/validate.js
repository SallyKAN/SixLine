/**
 * 验证工具函数
 */

/**
 * 验证手机号
 * @param {string} phone 手机号
 * @returns {boolean}
 */
export function validatePhone(phone) {
  const reg = /^1[3-9]\d{9}$/;
  return reg.test(phone);
}

/**
 * 验证邮箱
 * @param {string} email 邮箱
 * @returns {boolean}
 */
export function validateEmail(email) {
  const reg = /^[a-zA-Z0-9._%+-]+@[a-zA-Z0-9.-]+\.[a-zA-Z]{2,}$/;
  return reg.test(email);
}

/**
 * 验证身份证号
 * @param {string} idCard 身份证号
 * @returns {boolean}
 */
export function validateIdCard(idCard) {
  const reg = /(^\d{15}$)|(^\d{18}$)|(^\d{17}(\d|X|x)$)/;
  return reg.test(idCard);
}

/**
 * 验证银行卡号
 * @param {string} cardNo 银行卡号
 * @returns {boolean}
 */
export function validateBankCard(cardNo) {
  const reg = /^\d{16,19}$/;
  return reg.test(cardNo);
}

/**
 * 验证密码强度
 * @param {string} password 密码
 * @returns {Object}
 */
export function validatePassword(password) {
  const result = {
    isValid: false,
    score: 0,
    suggestions: []
  };

  if (!password || password.length < 6) {
    result.suggestions.push('密码长度至少6位');
    return result;
  }

  let score = 0;
  
  // 长度检查
  if (password.length >= 8) score += 1;
  if (password.length >= 12) score += 1;
  
  // 包含数字
  if (/\d/.test(password)) score += 1;
  
  // 包含小写字母
  if (/[a-z]/.test(password)) score += 1;
  
  // 包含大写字母
  if (/[A-Z]/.test(password)) score += 1;
  
  // 包含特殊字符
  if (/[!@#$%^&*(),.?":{}|<>]/.test(password)) score += 1;

  result.score = score;
  result.isValid = score >= 3;

  if (score < 3) {
    result.suggestions.push('建议包含数字、字母和特殊字符');
  }

  return result;
}

/**
 * 验证URL
 * @param {string} url URL
 * @returns {boolean}
 */
export function validateUrl(url) {
  try {
    new URL(url);
    return true;
  } catch {
    return false;
  }
}

/**
 * 验证是否为数字
 * @param {any} value 值
 * @returns {boolean}
 */
export function validateNumber(value) {
  return !isNaN(value) && isFinite(value);
}

/**
 * 验证是否为空
 * @param {any} value 值
 * @returns {boolean}
 */
export function validateEmpty(value) {
  if (value === null || value === undefined) return true;
  if (typeof value === 'string') return value.trim() === '';
  if (Array.isArray(value)) return value.length === 0;
  if (typeof value === 'object') return Object.keys(value).length === 0;
  return false;
} 