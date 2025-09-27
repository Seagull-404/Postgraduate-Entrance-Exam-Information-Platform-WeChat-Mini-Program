// pages/score/score.js
const app = getApp()

Page({

  /**
   * 页面的初始数据
   */
  data: {
    searchKey: '',
    currentType: 'all',
    currentYear: 'all',
    scores: [],
    page: 1,
    pageSize: 10,
    hasMore: true,
    isLoading: false
  },

  /**
   * 生命周期函数--监听页面加载
   */
  onLoad(options) {
    this.loadScores()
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
    this.setData({
      page: 1,
      scores: [],
      hasMore: true
    })
    this.loadScores()
  },

  /**
   * 页面上拉触底事件的处理函数
   */
  onReachBottom() {
    if (this.data.hasMore && !this.data.isLoading) {
      this.loadMore()
    }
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
      scores: [],
      hasMore: true
    })
    this.loadScores()
  },

  switchType(e) {
    const type = e.currentTarget.dataset.type
    this.setData({
      currentType: type,
      page: 1,
      scores: [],
      hasMore: true
    })
    this.loadScores()
  },

  switchYear(e) {
    const year = e.currentTarget.dataset.year
    this.setData({
      currentYear: year,
      page: 1,
      scores: [],
      hasMore: true
    })
    this.loadScores()
  },

  loadScores() {
    if (this.data.isLoading) return

    this.setData({
      isLoading: true
    })

    wx.cloud.callFunction({
      name: 'getScores',
      data: {
        page: this.data.page,
        pageSize: this.data.pageSize,
        type: this.data.currentType,
        year: this.data.currentYear,
        searchKey: this.data.searchKey
      },
      success: res => {
        if (res.result.code === 0) {
          const scores = res.result.data
          this.setData({
            scores: [...this.data.scores, ...scores],
            hasMore: scores.length === this.data.pageSize,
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
        console.error('获取分数列表失败：', err)
        wx.showToast({
          title: '获取失败，请重试',
          icon: 'none'
        })
      },
      complete: () => {
        this.setData({
          isLoading: false
        })
        wx.stopPullDownRefresh()
      }
    })
  },

  loadMore() {
    this.loadScores()
  },

  viewScoreDetail(e) {
    const id = e.currentTarget.dataset.id
    wx.navigateTo({
      url: `/pages/score/detail/detail?id=${id}`
    })
  }
})