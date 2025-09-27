const { dbUtil, collections } = require('../../utils/dbUtil')
const app = getApp()

Page({
  /**
   * 页面的初始数据
   */
  data: {
    experiences: [],
    loading: true,
    page: 1,
    hasMore: true,
    schools: [],
    majors: [],
    filterType: 'all',
    currentFilter: '',
    searchValue: ''
  },

  /**
   * 生命周期函数--监听页面加载
   */
  onLoad: function (options) {
    this.loadExperiences()
    this.loadSchoolsAndMajors()
  },

  /**
   * 格式化日期为友好显示
   */
  formatDate: function(dateString) {
    if (!dateString) return '';
    
    const date = new Date(dateString);
    const now = new Date();
    
    // 无效日期返回空字符串
    if (isNaN(date.getTime())) return '';
    
    const diffMs = now - date;
    const diffSec = Math.floor(diffMs / 1000);
    const diffMin = Math.floor(diffSec / 60);
    const diffHour = Math.floor(diffMin / 60);
    const diffDay = Math.floor(diffHour / 24);
    
    // 1分钟内
    if (diffSec < 60) {
      return '刚刚';
    }
    // 1小时内
    else if (diffMin < 60) {
      return `${diffMin}分钟前`;
    }
    // 24小时内
    else if (diffHour < 24) {
      return `${diffHour}小时前`;
    }
    // 30天内
    else if (diffDay < 30) {
      return `${diffDay}天前`;
    }
    // 超过30天显示具体日期
    else {
      const year = date.getFullYear();
      const month = date.getMonth() + 1;
      const day = date.getDate();
      return `${year}-${month < 10 ? '0' + month : month}-${day < 10 ? '0' + day : day}`;
    }
  },

  /**
   * 加载经验分享数据
   */
  loadExperiences: function(refresh = false) {
    if (refresh) {
      this.setData({
        page: 1,
        experiences: [],
        hasMore: true
      })
    }

    if (!this.data.hasMore || this.data.loading) return

    this.setData({ loading: true })

    // 构建查询条件
    let where = {}
    if (this.data.filterType === 'school' && this.data.currentFilter) {
      where.school = this.data.currentFilter
    } else if (this.data.filterType === 'major' && this.data.currentFilter) {
      where.major = this.data.currentFilter
    }

    if (this.data.searchValue) {
      where.title = wx.cloud.database().RegExp({
        regexp: this.data.searchValue,
        options: 'i'
      })
    }

    dbUtil.queryViaCloud(collections.EXPERIENCES, where, { createTime: 'desc' }, this.data.page, 10)
      .then(res => {
        const { data, total } = res.result
        
        // 格式化日期
        const formattedData = data.map(item => {
          return {
            ...item,
            createTime: this.formatDate(item.createTime),
            // 确保有作者姓名，如果没有则使用默认名
            author: item.author || '用户',
            // 确保有正确的点赞数
            likes: item.likes || 0
          };
        });
        
        // 追加数据
        const experiences = [...this.data.experiences, ...formattedData]
        
        this.setData({
          experiences,
          loading: false,
          hasMore: experiences.length < total
        })
      })
      .catch(err => {
        console.error('加载经验分享失败:', err)
        this.setData({ loading: false })
        wx.showToast({
          title: '加载失败，请重试',
          icon: 'none'
        })
      })
  },

  /**
   * 加载学校和专业数据用于筛选
   */
  loadSchoolsAndMajors: function() {
    // 加载学校数据
    dbUtil.school.getAll().then(res => {
      this.setData({
        schools: res.result.data.map(item => item.name)
      })
    })

    // 加载专业数据
    dbUtil.major.getAll().then(res => {
      this.setData({
        majors: res.result.data.map(item => item.name)
      })
    })
  },

  /**
   * 查看经验详情
   */
  viewDetail: function(e) {
    const id = e.currentTarget.dataset.id
    wx.navigateTo({
      url: `/pages/experience/detail/detail?id=${id}`
    })
  },

  /**
   * 点赞
   */
  likeExperience: function(e) {
    const id = e.currentTarget.dataset.id
    
    if (!app.globalData.userInfo) {
      wx.showToast({
        title: '请先登录',
        icon: 'none'
      })
      return
    }
    
    dbUtil.experience.like(id).then(res => {
      if (res.result.success) {
        // 更新本地数据
        const experiences = this.data.experiences.map(item => {
          if (item._id === id) {
            return {
              ...item,
              likes: (item.likes || 0) + 1
            }
          }
          return item
        })
        
        this.setData({ experiences })
        
        wx.showToast({
          title: '点赞成功',
          icon: 'success'
        })
      }
    }).catch(err => {
      console.error('点赞失败:', err)
      wx.showToast({
        title: '点赞失败，请重试',
        icon: 'none'
      })
    })
  },

  /**
   * 发布经验
   */
  publishExperience: function() {
    if (!app.globalData.userInfo) {
      wx.showToast({
        title: '请先登录',
        icon: 'none'
      })
      return
    }
    
    wx.navigateTo({
      url: '/pages/experience/publish/publish'
    })
  },

  /**
   * 切换筛选类型
   */
  changeFilterType: function(e) {
    const filterType = e.currentTarget.dataset.type
    this.setData({
      filterType,
      currentFilter: ''
    }, () => {
      this.loadExperiences(true)
    })
  },

  /**
   * 选择筛选条件
   */
  selectFilter: function(e) {
    const filter = e.detail.value
    this.setData({
      currentFilter: filter
    }, () => {
      this.loadExperiences(true)
    })
  },

  /**
   * 搜索
   */
  onSearch: function(e) {
    this.setData({
      searchValue: e.detail.value
    }, () => {
      this.loadExperiences(true)
    })
  },

  /**
   * 页面上拉触底事件的处理函数
   */
  onReachBottom: function () {
    if (this.data.hasMore) {
      this.setData({
        page: this.data.page + 1
      }, () => {
        this.loadExperiences()
      })
    }
  },

  /**
   * 页面相关事件处理函数--监听用户下拉动作
   */
  onPullDownRefresh: function () {
    this.loadExperiences(true)
    wx.stopPullDownRefresh()
  },

  /**
   * 返回上一页
   */
  navigateBack: function() {
    wx.navigateBack({
      delta: 1
    })
  },

  /**
   * 加载更多
   */
  loadMore: function() {
    this.setData({
      page: this.data.page + 1
    }, () => {
      this.loadExperiences()
    })
  },
  /**
   * 处理学校选择
   */
  handleSchoolSelect: function(e) {
    const selectedSchool = e.detail.value
    this.setData({
      currentFilter: selectedSchool,
      filterType: 'school'
    }, () => {
      this.loadExperiences(true)
    })
  }
})    