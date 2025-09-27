// pages/policy/policy.js
const app = getApp()

Page({

  /**
   * 页面的初始数据
   */
  data: {
    searchKey: '',
    currentCategory: 'all',
    policies: [],
    page: 1,
    pageSize: 10,
    hasMore: true,
    isLoading: false
  },

  /**
   * 生命周期函数--监听页面加载
   */
  onLoad(options) {
    this.loadPolicies()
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

  onSearchInput(e) {
    this.setData({
      searchKey: e.detail.value
    })
  },

  handleSearch() {
    this.setData({
      page: 1,
      policies: [],
      hasMore: true
    })
    this.loadPolicies()
  },

  switchCategory(e) {
    const category = e.currentTarget.dataset.category
    this.setData({
      currentCategory: category,
      page: 1,
      policies: [],
      hasMore: true
    })
    this.loadPolicies()
  },

  loadPolicies() {
    if (this.data.isLoading) return

    this.setData({
      isLoading: true
    })

    wx.cloud.callFunction({
      name: 'getPolicies',
      data: {
        page: this.data.page,
        pageSize: this.data.pageSize,
        category: this.data.currentCategory === 'all' ? '' : this.data.currentCategory,
        searchKey: this.data.searchKey
      },
      success: res => {
        if (res.result.code === 0) {
          const policies = res.result.data
          this.setData({
            policies: [...this.data.policies, ...policies],
            hasMore: policies.length === this.data.pageSize,
            page: this.data.page + 1
          })
        } else {
          wx.showToast({
            title: res.result.message,
            icon: 'none'
          })
        }
      },
      fail: err => {
        console.error('获取政策列表失败：', err)
        wx.showToast({
          title: '获取失败，请重试',
          icon: 'none'
        })
      },
      complete: () => {
        this.setData({
          isLoading: false
        })
      }
    })
  },

  loadMore() {
    this.loadPolicies()
  },

  viewPolicy(e) {
    const id = e.currentTarget.dataset.id
    wx.navigateTo({
      url: `/pages/policy/detail/detail?id=${id}`
    })
  }
})