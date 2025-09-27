const app = getApp()
import { localDB } from '../../../utils/localData'

Page({
  data: {
    username: '',
    password: '',
    isLoading: false
  },

  onLoad(options) {
    
  },

  // 监听输入
  onUsernameInput(e) {
    this.setData({
      username: e.detail.value
    })
  },

  onPasswordInput(e) {
    this.setData({
      password: e.detail.value
    })
  },

  // 处理用户登录
  handleLogin() {
    const { username, password } = this.data
    
    if (!username || !password) {
      wx.showToast({
        title: '请输入管理员账号和密码',
        icon: 'none'
      })
      return
    }
    
    this.setData({ isLoading: true })
    
    const result = localDB.adminLogin(username, password)
    
    this.setData({ isLoading: false })
    
    if (result.success) {
      const app = getApp()
      app.globalData.isLogin = true
      app.globalData.userInfo = result.admin
      app.globalData.userInfo.isAdmin = true
      
      wx.setStorageSync('adminToken', result.admin)
      
      wx.showToast({
        title: '管理员登录成功',
        icon: 'success'
      })
      
      setTimeout(() => {
        wx.reLaunch({
          url: '/pages/admin/index/index'
        })
      }, 1500)
    } else {
      wx.showToast({
        title: result.errMsg || '管理员账号或密码错误',
        icon: 'none'
      })
    }
  },

  navigateBack() {
    wx.navigateBack()
  },

  navigateToRegister() {
    wx.navigateTo({
      url: '/pages/register/register'
    })
  },

  navigateToAdmin() {
    wx.navigateTo({
      url: '/pages/admin/login/login'
    })
  }
}) 