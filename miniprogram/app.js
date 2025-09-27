// app.js
App({
  // 全局数据初始化 - 放在App对象的顶层
  globalData: {
    userInfo: null,
    adminInfo: null,
    isLogin: false,
    isAdmin: false,
    isGuest: false,
    isAppReady: false,
    cloudInit: false // 云初始化标志
  },

  onLaunch: function() {
    // 将所有初始化操作放入延时队列，避免过早调用API
    setTimeout(() => {
      this.initApp();
    }, 300);
  },

  // 将初始化逻辑拆分到单独的函数中
  initApp: function() {
    // 首先进行云初始化
    if (!wx.cloud) {
      console.error('请使用 2.2.3 或以上的基础库以使用云能力')
    } else {
      wx.cloud.init({
        env: 'cloud1-8gqs074oe0b9c231', // 云环境ID
        traceUser: true
      });
      
      console.log('云环境初始化成功，环境ID：cloud1-8gqs074oe0b9c231');
      
      // 设置云初始化完成标志
      this.globalData.cloudInit = true;
      
      // 其他云相关操作再次延迟执行
      setTimeout(() => {
        this.initAfterCloud();
      }, 200);
    }
    
    // 将本地存储操作放入异步队列
    setTimeout(() => {
      try {
      const logs = wx.getStorageSync('logs') || []
      logs.unshift(Date.now())
      wx.setStorageSync('logs', logs)
      } catch (e) {
        console.error('本地存储操作失败:', e)
      }
    }, 500);
    
    // 检查更新
    this.checkUpdate();

    // 登录
    setTimeout(() => {
    wx.login({
      success: res => {
        // 发送 res.code 到后台换取 openId, sessionKey, unionId
      }
      });
    }, 400);
    
    // 延迟标记应用准备完成
    setTimeout(() => {
      this.globalData.isAppReady = true
    }, 1000)
  },
  
  // 在云初始化后执行的逻辑
  initAfterCloud() {
    // 检查云数据库连接 - 不依赖特定集合存在
    try {
      const db = wx.cloud.database()
      // 不检查特定集合，只确认数据库连接正常
      console.log('云数据库连接成功')
      
      // 初始化数据库集合
      this.initDatabaseCollections()
      
      // 检查是否已初始化数据
      this.checkIfDataInitialized()
    } catch (err) {
      console.error('云数据库连接失败：', err)
    }
    
    // 自动登录逻辑 - 确保在app初始化时执行
    this.autoLogin();
  },
  
  // 初始化数据库集合
  initDatabaseCollections() {
    console.log('正在检查并初始化数据库集合...')
    
    // 调用云函数初始化数据库集合
    wx.cloud.callFunction({
      name: 'initCollections',
      data: {
        collections: ['users', 'schools', 'majors', 'policies', 'experiences']
      },
      success: res => {
        console.log('数据库集合初始化成功:', res)
      },
      fail: err => {
        console.error('数据库集合初始化失败:', err)
        
        // 如果云函数不存在，尝试通过客户端直接创建（有权限限制）
        try {
          const db = wx.cloud.database()
          this.createCollectionIfNotExists(db, 'users')
          this.createCollectionIfNotExists(db, 'schools')
          this.createCollectionIfNotExists(db, 'majors')
          this.createCollectionIfNotExists(db, 'policies')
          this.createCollectionIfNotExists(db, 'experiences')
        } catch (e) {
          console.error('客户端创建集合失败:', e)
        }
      }
    })
  },
  
  // 如果集合不存在则创建（注意：客户端创建集合有权限限制）
  createCollectionIfNotExists(db, collectionName) {
    db.createCollection(collectionName)
      .then(() => {
        console.log(`集合 ${collectionName} 创建成功`)
      })
      .catch(err => {
        // 忽略"集合已存在"的错误
        if (err.errCode !== -501001) {
          console.error(`创建集合 ${collectionName} 失败:`, err)
        } else {
          console.log(`集合 ${collectionName} 已存在`)
        }
      })
  },
  
  // 自动登录逻辑
  autoLogin() {
    // 优先检查管理员登录状态
    const adminToken = wx.getStorageSync('adminToken')
    if (adminToken && adminToken.id && adminToken.expire && adminToken.expire > Date.now()) {
      // 超级管理员特殊处理
      if (adminToken.role === 'superadmin' && adminToken.username === 'admin') {
        this.globalData.isAdmin = true
        this.globalData.adminInfo = {
          _id: adminToken.id,
          username: adminToken.username,
          role: adminToken.role,
          name: adminToken.name
        }
        
        // 更新过期时间
        const updatedToken = {
          ...adminToken,
          expire: Date.now() + 24 * 60 * 60 * 1000 // 1天有效期
        }
        wx.setStorageSync('adminToken', updatedToken)
        
        // 若有管理员登录回调，则触发
        if (this.adminLoginReadyCallback) {
          this.adminLoginReadyCallback(this.globalData.adminInfo)
        }
        
        console.log('管理员自动登录成功')
        return; // 已登录为管理员，不再检查普通用户登录
      } else {
        // 普通管理员验证令牌
        wx.cloud.callFunction({
          name: 'verifyAdminToken',
          data: {
            token: adminToken
          },
          success: res => {
            if (res.result && res.result.success) {
              // 令牌有效，设置全局状态
              this.globalData.isAdmin = true
              this.globalData.adminInfo = res.result.data.adminInfo
              
              // 更新令牌过期时间
              const updatedToken = {
                ...adminToken,
                expire: Date.now() + 24 * 60 * 60 * 1000 // 1天有效期
              }
              wx.setStorageSync('adminToken', updatedToken)
              
              // 若有管理员登录回调，则触发
              if (this.adminLoginReadyCallback) {
                this.adminLoginReadyCallback(res.result.data.adminInfo)
              }
              
              console.log('管理员自动登录成功')
              return; // 已登录为管理员，不再检查普通用户登录
            } else {
              // 令牌无效，清除
              wx.removeStorageSync('adminToken')
            }
          },
          fail: (err) => {
            // 验证失败，不清除令牌，等待下次尝试
            console.error('管理员自动登录验证失败', err)
          }
        })
      }
    }
    
    // 检查普通用户登录状态
    const userToken = wx.getStorageSync('userToken')
    if (userToken && userToken.id && userToken.expire && userToken.expire > Date.now()) {
      // 自动验证令牌有效性
      wx.cloud.callFunction({
        name: 'verifyToken',
        data: {
          type: 'user',
          token: userToken
        },
        success: res => {
          if (res.result && res.result.code === 0) {
            // 令牌有效，设置全局状态
            this.globalData.userInfo = res.result.data
            this.globalData.isLogin = true
            this.globalData.isGuest = false
            
            // 更新令牌过期时间（延长有效期）
            const updatedToken = {
              ...userToken,
              expire: Date.now() + 7 * 24 * 60 * 60 * 1000 // 7天有效期
            }
            wx.setStorageSync('userToken', updatedToken)
            
            // 若有自动登录回调，则触发
            if (this.userLoginReadyCallback) {
              this.userLoginReadyCallback(res.result.data)
            }
            
            console.log('用户自动登录成功')
          } else {
            // 令牌无效，清除
            wx.removeStorageSync('userToken')
          }
        },
        fail: (err) => {
          // 验证失败，不清除令牌，等待下次尝试
          console.error('自动登录验证失败', err)
        }
      })
    }
  },
  
  // 检查小程序是否有新版本
  checkUpdate() {
    const updateManager = wx.getUpdateManager()
    updateManager.onCheckForUpdate(function (res) {
      if (res.hasUpdate) {
        updateManager.onUpdateReady(function () {
          wx.showModal({
            title: '更新提示',
            content: '新版本已经准备好，是否重启应用？',
            success(res) {
              if (res.confirm) {
                updateManager.applyUpdate()
              }
            }
          })
        })
        
        updateManager.onUpdateFailed(function () {
          wx.showModal({
            title: '更新提示',
            content: '新版本下载失败，请检查网络后重试'
          })
        })
      }
    })
  },
  
  // 检查用户是否登录，返回Promise
  checkUserLogin() {
    return new Promise((resolve) => {
      if (this.globalData.isLogin) {
        resolve(true)
      } else {
        // 尝试从令牌获取登录状态
        const auth = require('./utils/auth')
        auth.checkUserAuth().then(isLoggedIn => {
          resolve(isLoggedIn)
        })
      }
    })
  },
  
  // 检查管理员是否登录，返回Promise
  checkAdminLogin() {
    return new Promise((resolve) => {
      if (this.globalData.isAdmin) {
        resolve(true)
      } else {
        // 尝试从令牌获取登录状态
        const auth = require('./utils/auth')
        auth.checkAdminAuth().then(isLoggedIn => {
          resolve(isLoggedIn)
        })
      }
    })
  },
  
  // 检查用户是否登录并提示
  checkLoginWithPrompt() {
    return new Promise((resolve) => {
      this.checkUserLogin().then(isLoggedIn => {
        if (!isLoggedIn) {
          wx.showModal({
            title: '提示',
            content: '请先登录',
            showCancel: false,
            success: function(res) {
              if (res.confirm) {
                wx.navigateTo({
                  url: '/pages/user-login/user-login'
                })
              }
            }
          })
        }
        resolve(isLoggedIn)
      })
    })
  },
  
  // 设置用户信息
  setUserInfo(userInfo) {
    this.globalData.userInfo = userInfo
    this.globalData.isLogin = true
    this.globalData.isGuest = false
  },
  
  // 用户退出登录
  logoutUser() {
    this.globalData.userInfo = null
    this.globalData.isLogin = false
    this.globalData.isGuest = false
    wx.removeStorageSync('userToken')
  },
  
  // 管理员退出登录
  logoutAdmin() {
    this.globalData.adminInfo = null
    this.globalData.isAdmin = false
    wx.removeStorageSync('adminToken')
  },
  
  // 检查数据是否已初始化
  checkIfDataInitialized() {
    const db = wx.cloud.database()
    
    // 尝试获取集合列表
    wx.cloud.callFunction({
      name: 'initData',
      data: { checkOnly: true }
    })
    .then(res => {
      console.log('数据库状态检查结果:', res)
      if (res.result && res.result.initialized) {
        console.log('数据库已初始化')
      } else {
        console.log('数据库未初始化，可以点击首页的"初始化数据库"按钮进行初始化')
      }
    })
    .catch(err => {
      console.error('检查数据库状态失败, 详细信息:', err)
      // 检查是否是因为云函数不存在
      if (err && err.errMsg && err.errMsg.includes('FunctionName parameter could not be found')) {
        console.error('云函数未部署，请先部署云函数')
      }
    })
  }
})
