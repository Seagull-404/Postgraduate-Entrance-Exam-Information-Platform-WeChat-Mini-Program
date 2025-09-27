/**
 * 身份验证工具类
 * 用于管理用户和管理员的登录状态、会话维护和自动登录功能
 */

const app = getApp()

// 用户令牌存储键名
const USER_TOKEN_KEY = 'userToken'
const ADMIN_TOKEN_KEY = 'adminToken'

/**
 * 检查用户登录状态
 * @returns {Promise<boolean>} 返回Promise，解析为用户是否已登录
 */
const checkUserAuth = () => {
  return new Promise((resolve) => {
    // 首先检查全局状态
    if (app.globalData.isLogin) {
      resolve(true)
      return
    }

    // 检查存储的令牌
    const userToken = wx.getStorageSync(USER_TOKEN_KEY)
    if (!userToken) {
      resolve(false)
      return
    }

    // 检查令牌是否过期
    if (userToken.expire && userToken.expire < Date.now()) {
      // 过期则清除
      wx.removeStorageSync(USER_TOKEN_KEY)
      resolve(false)
      return
    }

    // 验证令牌有效性
    wx.cloud.callFunction({
      name: 'verifyToken',
      data: {
        type: 'user',
        token: userToken
      },
      success: res => {
        if (res.result && res.result.code === 0) {
          // 令牌有效，更新全局状态
          app.globalData.userInfo = res.result.data
          app.globalData.isLogin = true
          app.globalData.isGuest = false
          
          // 更新令牌过期时间（延长有效期）
          const updatedToken = {
            ...userToken,
            expire: Date.now() + 7 * 24 * 60 * 60 * 1000 // 7天有效期
          }
          wx.setStorageSync(USER_TOKEN_KEY, updatedToken)
          
          resolve(true)
        } else {
          // 令牌无效，清除
          wx.removeStorageSync(USER_TOKEN_KEY)
          resolve(false)
        }
      },
      fail: () => {
        // 验证失败当作未登录处理
        resolve(false)
      }
    })
  })
}

/**
 * 检查管理员登录状态
 * @returns {Promise<boolean>} 返回Promise，解析为管理员是否已登录
 */
const checkAdminAuth = () => {
  return new Promise((resolve) => {
    // 首先检查全局状态
    if (app.globalData.isAdmin) {
      resolve(true)
      return
    }

    // 检查存储的令牌
    const adminToken = wx.getStorageSync(ADMIN_TOKEN_KEY)
    if (!adminToken) {
      resolve(false)
      return
    }

    // 检查令牌是否过期
    if (adminToken.expire && adminToken.expire < Date.now()) {
      // 过期则清除
      wx.removeStorageSync(ADMIN_TOKEN_KEY)
      resolve(false)
      return
    }

    // 验证令牌有效性 - 对于超级管理员可以跳过云函数验证
    if (adminToken.role === 'superadmin' && adminToken.username === 'admin') {
      // 更新全局状态
      app.globalData.isAdmin = true
      app.globalData.adminInfo = {
        _id: adminToken.id,
        username: adminToken.username,
        role: adminToken.role,
        name: adminToken.name
      }
      
      // 更新令牌过期时间（延长有效期）
      const updatedToken = {
        ...adminToken,
        expire: Date.now() + 24 * 60 * 60 * 1000 // 1天有效期
      }
      wx.setStorageSync(ADMIN_TOKEN_KEY, updatedToken)
      
      resolve(true)
      return
    }

    // 普通管理员验证令牌有效性
    wx.cloud.callFunction({
      name: 'verifyAdminToken',
      data: {
        token: adminToken
      },
      success: res => {
        if (res.result && res.result.success) {
          // 令牌有效，更新全局状态
          app.globalData.isAdmin = true
          app.globalData.adminInfo = res.result.data.adminInfo
          
          // 更新令牌过期时间（延长有效期）
          const updatedToken = {
            ...adminToken,
            expire: Date.now() + 24 * 60 * 60 * 1000 // 1天有效期
          }
          wx.setStorageSync(ADMIN_TOKEN_KEY, updatedToken)
          
          resolve(true)
        } else {
          // 令牌无效，清除
          wx.removeStorageSync(ADMIN_TOKEN_KEY)
          resolve(false)
        }
      },
      fail: () => {
        // 验证失败当作未登录处理
        resolve(false)
      }
    })
  })
}

/**
 * 用户登录
 * @param {Object} userInfo 用户信息
 * @param {string} tokenId 令牌ID
 * @param {number} expire 过期时间戳
 */
const loginUser = (userInfo, tokenId, expire) => {
  // 生成用户令牌
  const userToken = {
    id: tokenId || userInfo._id,
    expire: expire || (Date.now() + 7 * 24 * 60 * 60 * 1000), // 默认7天有效期
    avatarUrl: userInfo.avatarUrl || '', // 保存头像URL到token中
    nickname: userInfo.nickname || '',
    phone: userInfo.phone || ''
  }
  
  // 存储令牌和用户信息
  wx.setStorageSync(USER_TOKEN_KEY, userToken)
  
  // 更新全局状态
  app.globalData.userInfo = userInfo
  app.globalData.isLogin = true
  app.globalData.isGuest = false
}

/**
 * 管理员登录
 * @param {Object} adminInfo 管理员信息
 * @param {Object} token 令牌信息
 */
const loginAdmin = (adminInfo, token) => {
  // 存储令牌
  wx.setStorageSync(ADMIN_TOKEN_KEY, token)
  
  // 更新全局状态
  app.globalData.isAdmin = true
  app.globalData.adminInfo = adminInfo
}

/**
 * 用户登出
 */
const logoutUser = () => {
  // 清除令牌和用户信息
  wx.removeStorageSync(USER_TOKEN_KEY)
  
  // 更新全局状态
  app.globalData.userInfo = null
  app.globalData.isLogin = false
  app.globalData.isGuest = false
}

/**
 * 管理员登出
 */
const logoutAdmin = () => {
  // 清除令牌和管理员信息
  wx.removeStorageSync(ADMIN_TOKEN_KEY)
  
  // 更新全局状态
  app.globalData.isAdmin = false
  app.globalData.adminInfo = null
}

/**
 * 检查授权并跳转登录页
 * @param {string} loginType 登录类型，user 或 admin
 * @param {boolean} redirect 是否重定向（而非返回）
 * @param {Function} onSuccess 登录成功后的回调函数
 * @returns {Promise<boolean>} 返回Promise，解析为是否已登录
 */
const checkAuthAndRedirect = (loginType = 'user', redirect = false, onSuccess = null) => {
  return new Promise((resolve) => {
    const checkPromise = loginType === 'admin' ? checkAdminAuth() : checkUserAuth()
    
    checkPromise.then(isLoggedIn => {
      if (!isLoggedIn) {
        // 未登录，跳转到登录页
        const navigateFunc = redirect ? wx.redirectTo : wx.navigateTo
        navigateFunc({
          url: loginType === 'admin' ? '/pages/admin-login/admin-login' : '/pages/user-login/user-login'
        })
      } else if (onSuccess && typeof onSuccess === 'function') {
        // 已登录，执行成功回调
        onSuccess()
      }
      resolve(isLoggedIn)
    })
  })
}

module.exports = {
  checkUserAuth,
  checkAdminAuth,
  loginUser,
  loginAdmin,
  logoutUser,
  logoutAdmin,
  checkAuthAndRedirect
}
