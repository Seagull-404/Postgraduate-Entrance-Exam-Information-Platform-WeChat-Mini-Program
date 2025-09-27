Page({
  data: {
    searchKey: '',
    currentCategory: '',
    categories: ['文学', '理学', '工学', '医学', '经济学', '管理学', '法学', '教育学', '历史学', '农学', '艺术学'],
    majors: [],
    page: 1,
    pageSize: 10,
    hasMore: true,
    isLoading: false
  },

  onLoad: function() {
    this.loadMajors();
  },

  // 加载专业数据
  loadMajors: function(isRefresh = false) {
    if (this.data.isLoading) return;
    
    const page = isRefresh ? 1 : this.data.page;
    
    this.setData({
      isLoading: true,
      page: page
    });

    wx.cloud.callFunction({
      name: 'getMajors',
      data: {
        page: page,
        pageSize: this.data.pageSize,
        category: this.data.currentCategory,
        searchKey: this.data.searchKey
      }
    }).then(res => {
      const result = res.result || {};
      const list = result.list || [];
      
      this.setData({
        majors: isRefresh ? list : this.data.majors.concat(list),
        hasMore: list.length >= this.data.pageSize,
        isLoading: false,
        page: isRefresh ? 1 : this.data.page + 1
      });
    }).catch(err => {
      console.error('加载专业失败', err);
      this.setData({
        isLoading: false
      });
      wx.showToast({
        title: '加载失败，请重试',
        icon: 'none'
      });
    });
  },

  // 处理搜索输入
  onSearchInput: function(e) {
    this.setData({
      searchKey: e.detail.value
    });
  },

  // 执行搜索
  handleSearch: function() {
    this.loadMajors(true);
  },

  // 切换专业分类
  switchCategory: function(e) {
    const category = e.currentTarget.dataset.category;
    if (category !== this.data.currentCategory) {
      this.setData({
        currentCategory: category
      });
      this.loadMajors(true);
    }
  },

  // 加载更多
  loadMore: function() {
    if (this.data.hasMore && !this.data.isLoading) {
      this.loadMajors();
    }
  },

  // 查看专业详情
  viewMajor: function(e) {
    const id = e.currentTarget.dataset.id;
    wx.navigateTo({
      url: `/pages/major/detail/detail?id=${id}`
    });
  },

  // 下拉刷新
  onPullDownRefresh: function() {
    this.loadMajors(true);
    wx.stopPullDownRefresh();
  },

  // 上拉加载更多
  onReachBottom: function() {
    this.loadMore();
  }
}) 