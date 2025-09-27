Page({
  data: {
    major: {},
    id: '',
    isLoading: true
  },

  onLoad: function(options) {
    if (options.id) {
      this.setData({
        id: options.id
      });
      this.fetchMajorDetail(options.id);
    } else {
      wx.showToast({
        title: '专业信息不存在',
        icon: 'none'
      });
      setTimeout(() => {
        wx.navigateBack();
      }, 1500);
    }
  },

  // 获取专业详情数据
  fetchMajorDetail: function(id) {
    this.setData({
      isLoading: true
    });

    wx.cloud.callFunction({
      name: 'getMajorDetail',
      data: {
        id: id
      }
    }).then(res => {
      const result = res.result || {};
      const majorData = result.data || {};
      
      if (majorData) {
        this.setData({
          major: majorData,
          isLoading: false
        });
        // 设置页面标题
        wx.setNavigationBarTitle({
          title: majorData.name || '专业详情'
        });
      } else {
        this.handleError('未找到专业信息');
      }
    }).catch(err => {
      console.error('获取专业详情失败', err);
      this.handleError('获取专业详情失败');
    });
  },

  // 处理错误
  handleError: function(message) {
    this.setData({
      isLoading: false
    });
    wx.showToast({
      title: message,
      icon: 'none'
    });
    setTimeout(() => {
      wx.navigateBack();
    }, 1500);
  },

  // 查看相关院校
  viewSchool: function(e) {
    const schoolId = e.currentTarget.dataset.id;
    wx.navigateTo({
      url: `/pages/school/detail/detail?id=${schoolId}`
    });
  },

  // 分享
  onShareAppMessage: function() {
    const major = this.data.major;
    return {
      title: `${major.name || '专业详情'} - 高考志愿填报助手`,
      path: `/pages/major/detail/detail?id=${this.data.id}`
    };
  }
}) 