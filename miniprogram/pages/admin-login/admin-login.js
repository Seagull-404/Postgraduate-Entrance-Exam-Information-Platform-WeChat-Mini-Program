const app = getApp()
const auth = require('../../utils/auth')

Page({
  /**
   * 页面的初始数据
   */
  data: {
    username: '',
    password: '',
    showPassword: false,
    rememberPwd: false,
    usernameError: false,
    usernameErrorMsg: '',
    passwordError: false,
    passwordErrorMsg: ''
  },

  /**
   * 生命周期函数--监听页面加载
   */
  onLoad(options) {
    // 检查是否有记住的管理员用户名密码
    try {
      const adminLoginInfo = wx.getStorageSync('adminLoginInfo')
      if (adminLoginInfo) {
        this.setData({
          username: adminLoginInfo.username,
          password: adminLoginInfo.password,
          rememberPwd: true
        })
      }
    } catch (e) {
      console.error('读取存储的管理员登录信息失败', e)
    }
  },

  /**
   * 返回上一页
   */
  goBack() {
    wx.navigateBack()
  },

  /**
   * 用户名输入
   */
  onUsernameInput(e) {
    this.setData({
      username: e.detail.value,
      usernameError: false
    })
  },

  /**
   * 密码输入
   */
  onPasswordInput(e) {
    this.setData({
      password: e.detail.value,
      passwordError: false
    })
  },

  /**
   * 切换密码可见性
   */
  togglePasswordVisibility() {
    this.setData({
      showPassword: !this.data.showPassword
    })
  },

  /**
   * 切换记住密码
   */
  toggleRememberPwd() {
    this.setData({
      rememberPwd: !this.data.rememberPwd
    })
  },

  /**
   * 验证用户名
   */
  validateUsername() {
    if (!this.data.username) {
      this.setData({
        usernameError: true,
        usernameErrorMsg: '请输入管理员账号'
      })
      return false
    }
    return true
  },

  /**
   * 验证密码
   */
  validatePassword() {
    if (!this.data.password) {
      this.setData({
        passwordError: true,
        passwordErrorMsg: '请输入管理员密码'
      })
      return false
    }
    if (this.data.password.length < 6) {
      this.setData({
        passwordError: true,
        passwordErrorMsg: '密码长度不能少于6位'
      })
      return false
    }
    return true
  },

  /**
   * 处理登录
   */
  handleLogin() {
    // 验证输入
    if (!this.validateUsername() || !this.validatePassword()) {
      return
    }

    wx.showLoading({
      title: '登录中...'
    })

    // 使用直接验证方式
    if (this.data.username === 'admin' && this.data.password === '123456') {
      // 直接验证通过
      const adminToken = {
        id: 'admin_id',
        username: 'admin',
        role: 'superadmin',
        name: '系统管理员',
        loginTime: new Date().getTime(),
        expire: new Date().getTime() + 24 * 60 * 60 * 1000
      }
      
      const adminInfo = {
        _id: 'admin_id',
        username: 'admin',
        role: 'superadmin',
        name: '系统管理员'
      }
      
      // 使用auth模块登录
      auth.loginAdmin(adminInfo, adminToken)
      
      // 记住密码
      if (this.data.rememberPwd) {
        wx.setStorageSync('adminLoginInfo', {
          username: this.data.username,
          password: this.data.password
        })
      } else {
        wx.removeStorageSync('adminLoginInfo')
      }
      
      wx.hideLoading()
      wx.showToast({
        title: '登录成功',
        icon: 'success'
      })
      
      // 延迟跳转到管理员页面，使用navigateTo允许用户返回
      setTimeout(() => {
        wx.navigateTo({
          url: '/pages/admin/index/index'
        })
      }, 1500)
      
      return
    }

    // 调用管理员登录云函数
    wx.cloud.callFunction({
      name: 'adminLogin',
      data: {
        username: this.data.username,
        password: this.data.password
      },
      success: res => {
        console.log('云函数返回结果:', res)
        wx.hideLoading()
        
        if (res.result && res.result.success) {
          try {
            // 检查数据结构
            if (!res.result.data) {
              wx.showToast({
                title: '返回数据格式错误',
                icon: 'none'
              })
              return
            }
            
            const { token, adminInfo } = res.result.data
            
            if (!token) {
              wx.showToast({
                title: '登录成功但无令牌信息',
                icon: 'none'
              })
              return
            }
            
            // 使用auth模块登录
            auth.loginAdmin(adminInfo, token)
            
            // 记住密码
            if (this.data.rememberPwd) {
              wx.setStorageSync('adminLoginInfo', {
                username: this.data.username,
                password: this.data.password
              })
            } else {
              wx.removeStorageSync('adminLoginInfo')
            }
            
            wx.showToast({
              title: '登录成功',
              icon: 'success'
            })
            
            // 延迟跳转到管理员页面，使用navigateTo允许用户返回
            setTimeout(() => {
              wx.navigateTo({
                url: '/pages/admin/index/index'
              })
            }, 1500)
          } catch (err) {
            console.error('处理登录返回数据出错', err)
            wx.showToast({
              title: '登录处理出错',
              icon: 'none'
            })
          }
        } else {
          // 登录失败
          wx.showToast({
            title: res.result?.message || '管理员账号或密码错误',
            icon: 'none'
          })
        }
      },
      fail: err => {
        wx.hideLoading()
        console.error('管理员登录失败', err)
        wx.showToast({
          title: '登录失败，请检查网络',
          icon: 'none'
        })
      }
    })
  }
}) 