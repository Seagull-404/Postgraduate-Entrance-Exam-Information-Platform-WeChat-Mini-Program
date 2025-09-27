// components/auth-check/auth-check.js
const auth = require('../../utils/auth')

Component({
  /**
   * 组件的属性列表
   */
  properties: {
    // 需要的权限类型: user, admin, both (二者皆可)
    authType: {
      type: String,
      value: 'user'
    },
    // 是否需要重定向（替代back）
    redirect: {
      type: Boolean,
      value: false
    },
    // 是否自动触发检查
    autoCheck: {
      type: Boolean, 
      value: true
    }
  },

  /**
   * 组件的初始数据
   */
  data: {
    checkResult: false,
    isChecking: true
  },

  /**
   * 组件的生命周期
   */
  lifetimes: {
    attached: function() {
      if (this.data.autoCheck) {
        this.checkAuth()
      }
    }
  },

  /**
   * 组件的方法列表
   */
  methods: {
    /**
     * 检查权限
     * @returns {Promise<boolean>} 是否已授权
     */
    checkAuth: function() {
      this.setData({ isChecking: true })
      
      return new Promise((resolve) => {
        const { authType, redirect } = this.data
        
        const checkFunction = () => {
          // 根据权限类型选择检查方法
          if (authType === 'user') {
            return auth.checkAuthAndRedirect('user', redirect)
          } else if (authType === 'admin') {
            return auth.checkAuthAndRedirect('admin', redirect)
          } else if (authType === 'both') {
            // 检查任一权限是否满足
            return new Promise(async (resolveAuth) => {
              const isUser = await auth.checkUserAuth()
              if (isUser) {
                resolveAuth(true)
                return
              }
              
              const isAdmin = await auth.checkAdminAuth()
              if (isAdmin) {
                resolveAuth(true) 
                return
              }
              
              // 都不满足，跳转到用户登录
              if (!isUser && !isAdmin) {
                const navigateFunc = redirect ? wx.redirectTo : wx.navigateTo
                navigateFunc({
                  url: '/pages/user-login/user-login'
                })
              }
              
              resolveAuth(false)
            })
          }
        }
        
        // 执行检查
        checkFunction().then(result => {
          this.setData({ 
            checkResult: result,
            isChecking: false
          })
          this.triggerEvent('authResult', { result })
          resolve(result)
        })
      })
    }
  }
})