// pages/user/user.js
const app = getApp()
const auth = require('../../utils/auth')

Page({

  /**
   * 页面的初始数据
   */
  data: {
    isLogin: false,
    userInfo: null,
    isAdmin: false,
    hasNavigated: false // 添加防循环跳转标志
  },

  /**
   * 生命周期函数--监听页面加载
   */
  onLoad(options) {
    this.checkLoginStatus();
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
    // 每次显示页面时检查登录状态
    this.checkLoginStatus();
    
    // 如果用户是管理员且尚未导航过，则导航到管理员界面
    if (this.data.isAdmin && !this.data.hasNavigated) {
      this.setData({
        hasNavigated: true
      });
      setTimeout(() => {
        wx.navigateTo({
          url: '/pages/admin/index/index',
          fail: (err) => {
            console.error('导航到管理员页面失败:', err);
            // 重置导航标志以便下次尝试
            this.setData({
              hasNavigated: false
            });
          }
        });
      }, 200); // 短暂延迟确保页面先渲染
    }
  },

  /**
   * 生命周期函数--监听页面隐藏，重置导航标志
   */
  onHide() {
    // 页面隐藏时，延迟一段时间后重置导航标志，以便用户返回时能再次跳转
    setTimeout(() => {
      this.setData({
        hasNavigated: false
      });
    }, 500);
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

  /**
   * 导航到用户登录页
   */
  navigateToLogin() {
    wx.navigateTo({
      url: '/pages/user-login/user-login'
    })
  },

  /**
   * 导航到注册页面
   */
  navigateToRegister() {
    wx.navigateTo({
      url: '/pages/register/register'
    })
  },

  navigateToCollection() {
    if (!this.data.isLogin) {
      this.showLoginTip();
      return;
    }
    
    wx.navigateTo({
      url: '/pages/user/collection/collection'
    })
  },

  navigateToHistory() {
    if (!this.checkLogin()) return
    
    wx.navigateTo({
      url: '/pages/user/history/history'
    })
  },

  navigateToFeedback() {
    wx.navigateTo({
      url: '/pages/user/feedback/feedback'
    })
  },

  navigateToSetting() {
    wx.navigateTo({
      url: '/pages/user/setting/setting'
    })
  },

  navigateToAbout() {
    wx.navigateTo({
      url: '/pages/user/about/about'
    })
  },

  /**
   * 导航到管理员登录页
   */
  navigateToAdminLogin() {
    wx.navigateTo({
      url: '/pages/admin-login/admin-login'
    })
  },

  // 导航到管理员控制面板
  navigateToAdminPanel() {
    if (!this.checkAdminAuth()) return
    
    wx.navigateTo({
      url: '/pages/admin/index/index'
    })
  },

  checkLogin() {
    if (!this.data.isLogin) {
      wx.showModal({
        title: '提示',
        content: '请先登录',
        confirmText: '去登录',
        success: res => {
          if (res.confirm) {
            this.navigateToLogin()
          }
        }
      })
      return false
    }
    return true
  },

  // 检查管理员权限
  checkAdminAuth() {
    if (!this.data.isLogin || !this.data.isAdmin) {
      wx.showModal({
        title: '权限不足',
        content: '只有管理员才能访问此功能',
        showCancel: false
      })
      return false
    }
    return true
  },

  handleLogout() {
    wx.showModal({
      title: '提示',
      content: '确定要退出登录吗？',
      success: (res) => {
        if (res.confirm) {
          // 使用auth模块登出
          auth.logoutUser();
          
          this.setData({
            isLogin: false,
            userInfo: null
          });
          
          wx.showToast({
            title: '已退出登录',
            icon: 'success'
          });
        }
      }
    });
  },

  checkLoginStatus() {
    const app = getApp();
    
    // 使用auth模块检查登录状态
    auth.checkUserAuth().then(isLoggedIn => {
      if (isLoggedIn) {
        // 从全局变量获取用户信息
        const userInfo = app.globalData.userInfo;
        
        // 获取本地保存的userToken以确保能获取到avatarUrl
        const userToken = wx.getStorageSync('userToken');
        const avatarUrl = userInfo.avatarUrl || (userToken ? userToken.avatarUrl : '');
        
        // 合并信息确保头像URL的存在
        const mergedUserInfo = {
          ...userInfo,
          avatarUrl: avatarUrl || '/images/avatar.png' // 确保始终有默认头像
        };
        
        this.setData({
          isLogin: true,
          userInfo: mergedUserInfo
        });
        
        console.log('用户信息(包含头像):', mergedUserInfo);
      } else {
        this.setData({
          isLogin: false,
          userInfo: null
        });
      }
    });

    // 设置管理员状态
    auth.checkAdminAuth().then(isAdmin => {
      if (isAdmin) {
        this.setData({
          isAdmin: true
        });
      } else {
        this.setData({
          isAdmin: false
        });
      }
    });
  },

  showLoginTip() {
    wx.showModal({
      title: '提示',
      content: '请先登录',
      confirmText: '去登录',
      success: (res) => {
        if (res.confirm) {
          this.navigateToLogin();
        }
      }
    });
  },

  // 添加处理头像加载错误的函数
  onAvatarError(e) {
    console.error('头像加载失败，使用默认头像', e);
    this.setData({
      'userInfo.avatarUrl': '/images/avatar.png'
    });
  }
})