import { localDB } from '../../../utils/localData'

const app = getApp()

Page({
  data: {
    stats: { 
      schoolCount: 0, 
      majorCount: 0, 
      policyCount: 0, 
      userCount: 0 
    },
    admin: null,
    loginTime: '',
    systemVersion: 'V1.0.0',
    statusBarHeight: 20 // 默认值，将在onLoad中获取真实值
  },

  onLoad() {
    // 获取状态栏高度
    const systemInfo = wx.getSystemInfoSync();
    this.setData({
      statusBarHeight: systemInfo.statusBarHeight
    });
  
    // 检查管理员权限
    const admin = wx.getStorageSync('adminToken')
    if (!admin || !admin.id) {
      wx.redirectTo({ 
        url: '/pages/admin-login/admin-login',
        success: () => {
          wx.showToast({
            title: '请先登录管理员账户',
            icon: 'none'
          })
        }
      })
      return
    }
    
    // 设置登录时间
    const now = new Date()
    const loginTime = `${now.getFullYear()}-${String(now.getMonth() + 1).padStart(2, '0')}-${String(now.getDate()).padStart(2, '0')} ${String(now.getHours()).padStart(2, '0')}:${String(now.getMinutes()).padStart(2, '0')}`
    
    this.setData({ 
      admin,
      loginTime
    })
    
    // 获取统计数据
    this.loadStats()
  },
  
  onShow() {
    // 检查管理员登录状态，如果未登录则提示但不强制跳转
    const app = getApp();
    if (!app.globalData.isAdmin) {
      wx.showModal({
        title: '提示',
        content: '您已退出管理员登录，部分功能可能无法使用',
        showCancel: false
      });
    }
    
    // 每次显示页面时更新统计数据
    this.loadStats()
  },
  
  loadStats() {
    const stats = localDB.getStats()
    this.setData({ stats })
  },
  
  refreshStats() {
    wx.showLoading({
      title: '刷新中...',
    })
    
    setTimeout(() => {
      this.loadStats()
      wx.hideLoading()
      wx.showToast({
        title: '数据已更新',
        icon: 'success'
      })
    }, 500)
  },
  
  // 导航到学校管理
  navigateToSchool() {
    wx.navigateTo({
      url: '/pages/admin/school/school'
    })
  },
  
  // 导航到专业管理
  navigateToMajor() {
    wx.navigateTo({
      url: '/pages/admin/major/major'
    })
  },
  
  // 导航到政策管理
  navigateToPolicy() {
    wx.navigateTo({
      url: '/pages/admin/policy/policy'
    })
  },
  
  // 导航到用户管理
  navigateToUser() {
    wx.navigateTo({
      url: '/pages/admin/user/user'
    })
  },
  
  // 快捷导航到添加学校页面
  navigateToAddSchool() {
    wx.navigateTo({
      url: '/pages/admin/school/school?action=add'
    })
  },
  
  // 快捷导航到添加专业页面
  navigateToAddMajor() {
    wx.navigateTo({
      url: '/pages/admin/major/major?action=add'
    })
  },
  
  // 快捷导航到添加政策页面
  navigateToAddPolicy() {
    wx.navigateTo({
      url: '/pages/admin/policy/policy?action=add'
    })
  },
  
  // 导出数据
  exportData() {
    wx.showLoading({
      title: '准备导出...',
    })
    
    setTimeout(() => {
      wx.hideLoading()
      wx.showModal({
        title: '导出数据',
        content: '导出功能需要在后台服务中实现，是否查看导出说明？',
        showCancel: true,
        confirmText: '查看说明',
        success(res) {
          if (res.confirm) {
            wx.showModal({
              title: '数据导出说明',
              content: '数据导出功能需要后台服务器支持，可以将数据导出为Excel或CSV格式，便于管理员进行备份和分析。',
              showCancel: false,
              confirmText: '知道了'
            })
          }
        }
      })
    }, 800)
  },
  
  // 退出登录
  handleLogout() {
    wx.showModal({
      title: '提示',
      content: '确定要退出管理员登录吗？',
      success: res => {
        if (res.confirm) {
          wx.removeStorageSync('adminToken')
          app.globalData.isAdmin = false
          app.globalData.adminInfo = null
          
          wx.reLaunch({
            url: '/pages/index/index'
          })
        }
      }
    })
  },
  
  // 导航到主页
  navigateToHome() {
    wx.switchTab({
      url: '/pages/index/index'
    })
  }
}) 