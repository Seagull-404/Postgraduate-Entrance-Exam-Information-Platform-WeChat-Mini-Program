const app = getApp()
const { dbUtil, collections } = require('../../utils/dbUtil')

Page({
  /**
   * 页面的初始数据
   */
  data: {
    keyword: '',
    results: {
      schools: [],
      policies: []
    },
    loading: false
  },

  /**
   * 生命周期函数--监听页面加载
   */
  onLoad: function (options) {
    const { keyword } = options
    let results = {
      schools: [],
      policies: []
    }
    
    try {
      if (options.results) {
        results = JSON.parse(decodeURIComponent(options.results))
      }
    } catch (error) {
      console.error('解析搜索结果失败:', error)
    }
    
    this.setData({
      keyword,
      results
    })
    
    // 如果没有结果，则执行搜索
    if ((!results.schools || results.schools.length === 0) && 
        (!results.policies || results.policies.length === 0) && 
        keyword) {
      this.performSearch(keyword)
    }
  },

  /**
   * 执行搜索
   */
  performSearch: function(keyword) {
    if (!keyword) return
    
    this.setData({ loading: true })
    
    const promises = [
      this.searchSchools(keyword),
      this.searchPolicies(keyword)
    ]
    
    Promise.all(promises)
      .then(([schools, policies]) => {
        this.setData({
          results: {
            schools,
            policies
          },
          loading: false
        })
      })
      .catch(err => {
        console.error('搜索失败:', err)
        wx.showToast({
          title: '搜索失败，请重试',
          icon: 'none'
        })
        this.setData({ loading: false })
      })
  },
  
  /**
   * 搜索学校
   */
  searchSchools: function(keyword) {
    const where = {
      name: dbUtil.db.RegExp({
        regexp: keyword,
        options: 'i'
      })
    }
    
    return new Promise((resolve, reject) => {
      dbUtil.queryViaCloud(collections.SCHOOLS, where)
        .then(res => {
          if (res.result && res.result.data) {
            resolve(res.result.data)
          } else {
            resolve([])
          }
        })
        .catch(err => {
          console.error('搜索学校失败:', err)
          resolve([])
        })
    })
  },
  
  /**
   * 搜索政策
   */
  searchPolicies: function(keyword) {
    const where = {
      title: dbUtil.db.RegExp({
        regexp: keyword,
        options: 'i'
      })
    }
    
    return new Promise((resolve, reject) => {
      dbUtil.queryViaCloud(collections.POLICIES, where)
        .then(res => {
          if (res.result && res.result.data) {
            resolve(res.result.data)
          } else {
            resolve([])
          }
        })
        .catch(err => {
          console.error('搜索政策失败:', err)
          resolve([])
        })
    })
  },

  /**
   * 查看学校详情
   */
  viewSchool: function(e) {
    const id = e.currentTarget.dataset.id
    wx.navigateTo({
      url: `/pages/school/detail/detail?id=${id}`
    })
  },
  
  /**
   * 查看政策详情
   */
  viewPolicy: function(e) {
    const id = e.currentTarget.dataset.id
    wx.navigateTo({
      url: `/pages/policy/detail/detail?id=${id}`
    })
  },

  /**
   * 返回首页
   */
  goToHome: function() {
    wx.switchTab({
      url: '/pages/index/index'
    })
  }
}) 