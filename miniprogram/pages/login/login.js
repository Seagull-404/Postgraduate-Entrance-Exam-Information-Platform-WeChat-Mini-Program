// pages/login/login.js
const app = getApp()

Page({

  /**
   * 页面的初始数据
   */
  data: {
    phone: '',
    password: ''
  },

  /**
   * 生命周期函数--监听页面加载
   */
  onLoad(options) {
    // 检查是否已登录
    if (app.globalData.isLogin) {
      wx.switchTab({
        url: '/pages/index/index'
      })
    }
  },

  /**
   * 生命周期函数--监听页面初次渲染完成
   */
  onReady() {

  },

  /**
   * 生命周期函数--监听页面显示
   */
  onShow() {

  },

  /**
   * 生命周期函数--监听页面隐藏
   */
  onHide() {

  },

  /**
   * 生命周期函数--监听页面卸载
   */
  onUnload() {

  },

  /**
   * 页面相关事件处理函数--监听用户下拉动作
   */
  onPullDownRefresh() {

  },

  /**
   * 页面上拉触底事件的处理函数
   */
  onReachBottom() {

  },

  /**
   * 用户点击右上角分享
   */
  onShareAppMessage() {

  },

  onPhoneInput(e) {
    this.setData({
      phone: e.detail.value
    })
  },

  onPasswordInput(e) {
    this.setData({
      password: e.detail.value
    })
  },

  handleLogin() {
    const { phone, password } = this.data
    
    if (!phone) {
      wx.showToast({
        title: '请输入手机号',
        icon: 'none'
      })
      return
    }

    if (!password) {
      wx.showToast({
        title: '请输入密码',
        icon: 'none'
      })
      return
    }

    wx.showLoading({
      title: '登录中...'
    })

    wx.cloud.callFunction({
      name: 'login',
      data: {
        phone,
        password
      },
      success: res => {
        wx.hideLoading()
        if (res.result.code === 0) {
          app.globalData.userInfo = res.result.data
          app.globalData.isLogin = true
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
          wx.showToast({
            title: res.result.message,
            icon: 'none'
          })
        }
      },
      fail: err => {
        wx.hideLoading()
        wx.showToast({
          title: '登录失败，请重试',
          icon: 'none'
        })
        console.error('登录失败：', err)
      }
    })
  },

  navigateToRegister() {
    wx.navigateTo({
      url: '/pages/register/register'
    })
  },

  handleForgetPwd() {
    wx.navigateTo({
      url: '/pages/forget-pwd/forget-pwd'
    })
  },

  /**
   * 导航到用户登录页面
   */
  navigateToUserLogin() {
    wx.navigateTo({
      url: '/pages/user-login/user-login'
    })
  },

  /**
   * 导航到管理员登录页面
   */
  navigateToAdminLogin() {
    wx.navigateTo({
      url: '/pages/admin-login/admin-login'
    })
  },

  /**
   * 以游客身份继续浏览
   */
  continueAsGuest() {
    app.globalData.isGuest = true;
    wx.switchTab({
      url: '/pages/index/index'
    })
  }
})