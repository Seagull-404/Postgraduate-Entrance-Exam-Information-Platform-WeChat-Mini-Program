// pages/admin/user/user.js
const app = getApp()
const db = wx.cloud.database()
const _ = db.command
const usersCollection = db.collection('users')
const MAX_LIMIT = 20

/**
 * 格式化日期
 * @param {Date|number|string} date 日期对象、时间戳或ISO日期字符串
 * @returns {string} 格式化后的日期字符串
 */
function formatDate(date) {
  if (!date) return '未知时间'
  
  // 处理ISO格式字符串或时间戳
  if (typeof date === 'string' || typeof date === 'number') {
    date = new Date(date)
  }
  
  // 检查日期是否有效
  if (!(date instanceof Date) || isNaN(date)) {
    return '无效日期'
  }
  
  const year = date.getFullYear()
  const month = String(date.getMonth() + 1).padStart(2, '0')
  const day = String(date.getDate()).padStart(2, '0')
  const hour = String(date.getHours()).padStart(2, '0')
  const minute = String(date.getMinutes()).padStart(2, '0')
  
  return `${year}-${month}-${day} ${hour}:${minute}`
}

/**
 * 防抖函数
 * @param {Function} fn 要执行的函数
 * @param {number} delay 延迟时间
 * @returns {Function} 防抖后的函数
 */
function debounce(fn, delay) {
  let timer = null
  return function(...args) {
    if (timer) clearTimeout(timer)
    timer = setTimeout(() => {
      fn.apply(this, args)
    }, delay)
  }
}

Page({
  /**
   * 页面的初始数据
   */
  data: {
    userList: [],        // 用户列表
    totalUsers: 0,       // 用户总数
    loading: true,       // 加载状态
    loadingMore: false,  // 加载更多状态
    noMoreData: false,   // 没有更多数据
    pageSize: 15,        // 分页大小
    currentPage: 0,      // 当前页码
    
    // 提示消息
    showToast: false,
    toastMessage: ''
  },

  /**
   * 生命周期函数--监听页面加载
   */
  onLoad: function (options) {
    this.loadUserData()
  },

  /**
   * 页面相关事件处理函数--监听用户下拉动作
   */
  onPullDownRefresh: function () {
    this.refreshUserData()
  },

  /**
   * 页面上拉触底事件的处理函数
   */
  onReachBottom: function () {
    if (!this.data.noMoreData && !this.data.loadingMore) {
      this.loadMoreUsers()
    }
  },

  /**
   * 加载用户数据
   */
  loadUserData: function () {
    this.setData({
      loading: true,
      userList: [],
      currentPage: 0,
      noMoreData: false
    })
    
    // 先获取用户总数
    this.getUserCount().then(() => {
      // 获取第一页数据
      this.loadMoreUsers()
    })
  },
  
  /**
   * 刷新用户数据
   */
  refreshUserData: function () {
    this.loadUserData()
    wx.stopPullDownRefresh()
  },

  /**
   * 获取用户总数
   */
  getUserCount: function () {
    return new Promise((resolve, reject) => {
      // 使用云函数获取集合总数
      wx.cloud.callFunction({
        name: 'getCollectionCount',
        data: {
          collection: 'users'
        }
      })
      .then(res => {
        this.setData({
          totalUsers: res.result.total || 0
        })
        resolve(res.result.total)
      })
      .catch(err => {
        console.error('获取用户总数失败', err)
        this.showToast('获取用户总数失败')
        reject(err)
      })
    })
  },

  /**
   * 加载更多用户
   */
  loadMoreUsers: function () {
    const { currentPage, pageSize, userList } = this.data
    
    const nextPage = currentPage + 1
    const skip = currentPage * pageSize
    
    this.setData({
      loadingMore: true
    })
    
    // 使用云函数获取用户列表，避免小程序端查询限制
    wx.cloud.callFunction({
      name: 'getUsers',
      data: {
        skip,
        limit: pageSize
      }
    })
    .then(res => {
      const newUsers = res.result.data || []
      
      // 处理用户数据，格式化时间
      const processedUsers = newUsers.map(user => {
        return {
          ...user,
          createTimeFormatted: formatDate(user.createTime)
        }
      })
      
      // 更新数据
      this.setData({
        loadingMore: false,
        currentPage: nextPage,
        userList: [...userList, ...processedUsers],
        noMoreData: processedUsers.length < pageSize
      })
      
      // 如果是第一次加载，取消loading状态
      if (currentPage === 0) {
        this.setData({
          loading: false
        })
      }
    })
    .catch(err => {
      console.error('加载用户列表失败', err)
      this.showToast('加载用户列表失败')
      this.setData({
        loadingMore: false,
        loading: false
      })
    })
  },

  /**
   * 删除用户
   */
  deleteUser: function (e) {
    const index = e.currentTarget.dataset.index
    const user = this.data.userList[index]
    
    wx.showModal({
      title: '确认删除',
      content: `确定要删除用户 "${user.username}" 吗？此操作不可恢复。`,
      confirmText: '删除',
      confirmColor: '#ff4d4f',
      success: (res) => {
        if (res.confirm) {
          this.performUserDeletion(user._id)
        }
      }
    })
  },

  /**
   * 执行用户删除操作
   */
  performUserDeletion: function (userId) {
    wx.showLoading({
      title: '正在删除...',
    })
    
    // 调用云函数删除用户
    wx.cloud.callFunction({
      name: 'deleteUser',
      data: {
        userId
      }
    })
    .then(res => {
      wx.hideLoading()
      
      if (res.result && res.result.success) {
        this.showToast('删除用户成功')
        this.refreshUserData()
      } else {
        this.showToast(res.result.message || '删除用户失败')
      }
    })
    .catch(err => {
      wx.hideLoading()
      console.error('删除用户失败', err)
      this.showToast('删除用户失败')
    })
  },

  /**
   * 显示提示消息
   */
  showToast: function (message) {
    this.setData({
      showToast: true,
      toastMessage: message
    })
    
    setTimeout(() => {
      this.setData({
        showToast: false
      })
    }, 2000)
  },

  /**
   * 用户点击右上角分享
   */
  onShareAppMessage: function () {
    return {
      title: '用户管理',
      path: '/pages/admin/user/user'
    }
  }
})