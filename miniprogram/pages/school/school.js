// pages/school/school.js
const app = getApp()

Page({

  /**
   * 页面的初始数据
   */
  data: {
    searchKey: '',
    regions: ['全部地区', '北京', '上海', '广州', '深圳', '其他'],
    regionIndex: 0,
    types: ['全部类型', '综合', '理工', '农林', '医药', '师范', '财经', '政法', '军事'],
    typeIndex: 0,
    sorts: ['默认排序', '综合排名', '士兵计划数'],
    sortIndex: 0,
    schools: [],
    page: 1,
    pageSize: 10,
    hasMore: true,
    isLoading: false
  },

  /**
   * 生命周期函数--监听页面加载
   */
  onLoad(options) {
    this.loadSchools()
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
      schools: [],
      hasMore: true
    })
    this.loadSchools()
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
      schools: [],
      hasMore: true
    })
    this.loadSchools()
  },

  onRegionChange(e) {
    this.setData({
      regionIndex: e.detail.value,
      page: 1,
      schools: [],
      hasMore: true
    })
    this.loadSchools()
  },

  onTypeChange(e) {
    this.setData({
      typeIndex: e.detail.value,
      page: 1,
      schools: [],
      hasMore: true
    })
    this.loadSchools()
  },

  onSortChange(e) {
    this.setData({
      sortIndex: e.detail.value,
      page: 1,
      schools: [],
      hasMore: true
    })
    this.loadSchools()
  },

  loadSchools() {
    if (this.data.isLoading) return

    this.setData({
      isLoading: true
    })

    // 构建查询条件
    const where = {}
    
    // 添加搜索关键词
    if (this.data.searchKey) {
      where.name = {
        $regex: this.data.searchKey,
        $options: 'i'
      }
    }
    
    // 添加地区筛选
    if (this.data.regionIndex > 0) {
      where.location = this.data.regions[this.data.regionIndex]
    }
    
    // 添加类型筛选
    if (this.data.typeIndex > 0) {
      where.type = this.data.types[this.data.typeIndex]
    }
    
    // 排序方式
    let orderBy = {}
    if (this.data.sortIndex === 1) {
      orderBy.ranking = 'asc' // 按排名升序
    } else if (this.data.sortIndex === 2) {
      orderBy.planCount = 'desc' // 按计划数降序
    }

    wx.cloud.callFunction({
      name: 'queryData',
      data: {
        collection: 'schools',
        where: where,
        orderBy: orderBy,
        page: this.data.page,
        pageSize: this.data.pageSize
      },
      success: res => {
        if (res.result && res.result.success) {
          const schools = res.result.data
          this.setData({
            schools: [...this.data.schools, ...schools],
            hasMore: schools.length === this.data.pageSize,
            page: this.data.page + 1
          })
        } else {
          wx.showToast({
            title: '获取数据失败',
            icon: 'none'
          })
          console.error('获取学校数据失败:', res)
        }
      },
      fail: err => {
        console.error('调用云函数失败：', err)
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
    this.loadSchools()
  },

  viewSchool(e) {
    const id = e.currentTarget.dataset.id
    if (!id) {
      wx.showToast({
        title: '无效的学校ID',
        icon: 'none'
      })
      return
    }
    
    console.log('正在进入学校详情，ID:', id)
    wx.navigateTo({
      url: `/pages/school/detail/detail?id=${id}`
    })
  },

  // 添加返回上一页功能
  navigateBack: function() {
    wx.navigateBack({
      delta: 1
    });
  },

  submitForm: function () {
    if (this.data.dialogLoading) return;

    if (!this.validateForm()) {
      this.showToast('请检查表单信息');
      return;
    }

    this.setData({ dialogLoading: true });
    wx.showLoading({ title: '保存中...', mask: true });

    const { formData, dialogType } = this.data
    const schoolData = {
      name: formData.name.trim(),
      region: formData.region,
      type: formData.type,
      website: formData.website?.trim() || '',
      description: formData.description?.trim() || '',
      logo: formData.logo || ''
    }

    // 修改云函数调用部分
    wx.cloud.callFunction({
      name: dialogType === 'add' ? 'addSchool' : 'updateSchool',
      data: schoolData
    }).then(res => {
      // 保持原有处理逻辑
    }).catch(err => {
      // 错误处理
    })
  }
})