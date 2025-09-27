const app = getApp()
const auth = require('../../utils/auth')

Page({
  /**
   * 页面的初始数据
   */
  data: {
    phone: '',
    password: '',
    showPassword: false,
    rememberPwd: false,
    phoneError: false,
    phoneErrorMsg: '',
    passwordError: false,
    passwordErrorMsg: ''
  },

  /**
   * 生命周期函数--监听页面加载
   */
  onLoad(options) {
    // 检查是否有记住的用户名密码
    try {
      const userLoginInfo = wx.getStorageSync('userLoginInfo')
      if (userLoginInfo) {
        this.setData({
          phone: userLoginInfo.phone,
          password: userLoginInfo.password,
          rememberPwd: true
        })
      }
    } catch (e) {
      console.error('读取存储的登录信息失败', e)
    }
  },

  /**
   * 返回上一页
   */
  goBack() {
    wx.navigateBack()
  },

  /**
   * 手机号输入
   */
  onPhoneInput(e) {
    this.setData({
      phone: e.detail.value,
      phoneError: false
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
   * 处理忘记密码
   */
  handleForgetPwd() {
    wx.navigateTo({
      url: '/pages/forget-pwd/forget-pwd'
    })
  },

  /**
   * 验证手机号
   */
  validatePhone() {
    const phoneReg = /^1[3-9]\d{9}$/
    if (!this.data.phone) {
      this.setData({
        phoneError: true,
        phoneErrorMsg: '请输入手机号'
      })
      return false
    }
    if (!phoneReg.test(this.data.phone)) {
      this.setData({
        phoneError: true,
        phoneErrorMsg: '手机号格式不正确'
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
        passwordErrorMsg: '请输入密码'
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
    if (!this.validatePhone() || !this.validatePassword()) {
      return
    }

    wx.showLoading({
      title: '登录中...'
    })

    // 调用登录云函数
    wx.cloud.callFunction({
      name: 'login',
      data: {
        type: 'user',
        phone: this.data.phone,
        password: this.data.password
      },
      success: res => {
        wx.hideLoading()
        
        if (res.result && res.result.code === 0) {
          // 登录成功
          const userInfo = res.result.data
          const tokenId = userInfo._id
          const expire = Date.now() + 7 * 24 * 60 * 60 * 1000 // 7天
          
          // 使用auth模块登录
          auth.loginUser(userInfo, tokenId, expire)
          
          // 记住密码
          if (this.data.rememberPwd) {
            wx.setStorageSync('userLoginInfo', {
              phone: this.data.phone,
              password: this.data.password
            })
          } else {
            wx.removeStorageSync('userLoginInfo')
          }
          
          wx.showToast({
            title: '登录成功',
            icon: 'success'
          })
          
          // 延迟跳转
          setTimeout(() => {
            // 返回到上一页面而不是跳转到首页
            wx.navigateBack({
              delta: 1
            })
          }, 1500)
        } else {
          // 登录失败
          wx.showToast({
            title: res.result.message || '账号或密码错误',
            icon: 'none'
          })
        }
      },
      fail: err => {
        wx.hideLoading()
        console.error('登录失败', err)
        wx.showToast({
          title: '登录失败，请检查网络',
          icon: 'none'
        })
      }
    })
  },

  /**
   * 微信一键登录
   */
  handleWechatLogin(e) {
    if (e.detail.userInfo) {
      wx.showLoading({
        title: '登录中...'
      })
      
      // 获取用户信息后调用微信登录云函数
      wx.cloud.callFunction({
        name: 'wxLogin',
        data: {
          userInfo: e.detail.userInfo
        },
        success: res => {
          wx.hideLoading()
          
          if (res.result && res.result.code === 0) {
            // 登录成功
            const userInfo = res.result.data
            const tokenId = userInfo._id
            const expire = Date.now() + 7 * 24 * 60 * 60 * 1000 // 7天
            
            // 使用auth模块登录
            auth.loginUser(userInfo, tokenId, expire)
            
            wx.showToast({
              title: '登录成功',
              icon: 'success'
            })
            
            setTimeout(() => {
              wx.switchTab({
                url: '/pages/index/index'
              })
            }, 1500)
          } else {
            // 可能需要注册
            if (res.result && res.result.code === 1) {
              wx.showModal({
                title: '提示',
                content: '您尚未注册，是否立即注册？',
                success: (result) => {
                  if (result.confirm) {
                    wx.navigateTo({
                      url: '/pages/register/register?wxUserInfo=' + JSON.stringify(e.detail.userInfo)
                    })
                  }
                }
              })
            } else {
              // 其他错误
              wx.showToast({
                title: res.result?.message || '微信登录失败',
                icon: 'none'
              })
            }
          }
        },
        fail: err => {
          wx.hideLoading()
          console.error('微信登录失败:', err)
          
          wx.showToast({
            title: '微信登录失败，请检查网络',
            icon: 'none'
          })
        }
      })
    }
  },

  /**
   * 跳转到注册页面
   */
  navigateToRegister() {
    wx.navigateTo({
      url: '/pages/register/register'
    })
  }
}) 