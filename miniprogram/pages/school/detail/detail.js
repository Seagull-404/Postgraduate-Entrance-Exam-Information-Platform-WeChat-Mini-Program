const app = getApp()

Page({
  /**
   * 页面的初始数据
   */
  data: {
    id: null,
    school: null,
    currentTab: 'intro',
    isCollected: false,
    years: ['全部年份', '2023年', '2022年', '2021年', '2020年', '2019年'],
    yearIndex: 0,
    scores: [],
    enrollmentStatistics: [], // 招生人数统计
    majorCategories: [], // 招生专业分类
    mapMarkers: []
  },

  /**
   * 生命周期函数--监听页面加载
   */
  onLoad(options) {
    if (options.id) {
      this.setData({
        id: options.id
      })
      this.loadSchoolDetail(options.id)
      this.checkIfCollected(options.id)
    }
  },

  /**
   * 加载学校详情
   */
  loadSchoolDetail(id) {
    wx.showLoading({
      title: '加载中...'
    })

    // 检查ID是否有效
    if (!id || typeof id !== 'string' || id.trim() === '') {
      wx.hideLoading()
      wx.showToast({
        title: '无效的学校ID',
        icon: 'none'
      })
      return
    }

    console.log('正在查询学校数据，ID:', id)

    wx.cloud.callFunction({
      name: 'queryData',
      data: {
        collection: 'schools',
        where: {
          _id: id
        }
      },
      success: res => {
        wx.hideLoading()
        
        // 增加错误处理和日志记录，但不要作为错误抛出
        console.log('获取学校详情返回结果:', res)
        
        // 检查result是否存在且包含数据
        if (res.result && res.result.data && Array.isArray(res.result.data) && res.result.data.length > 0) {
          const school = res.result.data[0]
          
          // 处理学校特色数据，确保格式正确
          if (school.features && typeof school.features === 'string') {
            school.featuresList = this.parseFeatures(school.features)
          }

          // 处理招生人数数据，如果没有则创建示例数据
          if (!school.enrollmentData || !Array.isArray(school.enrollmentData)) {
            school.enrollmentData = this.generateSampleEnrollmentData()
          }
          
          // 创建地图markers数据
          let mapMarkers = []
          if (school.latitude && school.longitude) {
            mapMarkers = [{
              id: 1,
              longitude: school.longitude,
              latitude: school.latitude,
              iconPath: '/images/location.png',
              width: 30,
              height: 30,
              callout: {
                content: school.name,
                padding: 10,
                borderRadius: 5,
                display: 'ALWAYS'
              }
            }]
          }
          
          this.setData({
            school: school,
            mapMarkers: mapMarkers
          })
          
          wx.setNavigationBarTitle({
            title: school.name
          })
          
          // 加载招生专业分类数据
          this.loadMajorCategories(id)
        } else {
          // 处理空数据或格式不符的情况
          console.warn('学校数据为空或格式不符:', res)
          
          // 创建一个默认学校数据，避免页面显示错误
          const defaultSchool = {
            name: '学校信息',
            introduction: '暂无学校介绍',
            type: '暂无数据',
            location: '暂无数据',
            founded: '暂无数据',
            affiliation: '暂无数据',
            features: '暂无特色信息',
            address: '暂无地址信息',
            transportation: '暂无交通信息',
            website: '暂无网站',
            phone: '暂无电话',
            email: '暂无邮箱',
            soldierPolicy: '暂无士兵计划政策信息',
            policies: [],
            majors: []
          }
          
          this.setData({
            school: defaultSchool
          })
          
          wx.showToast({
            title: '未找到学校信息',
            icon: 'none',
            duration: 2000
          })
        }
      },
      fail: err => {
        wx.hideLoading()
        console.error('获取学校详情失败：', err)
        wx.showToast({
          title: '获取失败，请重试',
          icon: 'none',
          duration: 2000
        })
      }
    })
  },

  /**
   * 解析学校特色字符串为结构化数据
   */
  parseFeatures(featuresStr) {
    if (!featuresStr) return [];
    
    // 尝试将字符串转为对象
    try {
      // 如果是JSON字符串，直接解析
      if (featuresStr.startsWith('[') && featuresStr.endsWith(']')) {
        return JSON.parse(featuresStr);
      }
      
      // 否则将文本按段落分割并格式化
      const paragraphs = featuresStr.split('\n').filter(p => p.trim());
      return paragraphs.map((p, index) => ({
        title: `特色${index + 1}`,
        description: p.trim(),
        icon: `/images/feature-${(index % 5) + 1}.png`
      }));
    } catch (err) {
      console.error('解析学校特色失败:', err);
      
      // 生成默认特色数据
      return [
        {
          title: '学科优势',
          description: featuresStr.slice(0, 50) + (featuresStr.length > 50 ? '...' : ''),
          icon: '/images/feature-1.png'
        }
      ];
    }
  },

  /**
   * 生成示例招生人数数据（如果没有实际数据）
   */
  generateSampleEnrollmentData() {
    const currentYear = new Date().getFullYear();
    const data = [];
    
    for (let i = 4; i >= 0; i--) {
      const year = currentYear - i;
      // 生成100-500之间的随机数
      const count = Math.floor(Math.random() * 400) + 100;
      
      data.push({
        year: year,
        count: count
      });
    }
    
    return data;
  },

  /**
   * 加载专业分类数据
   */
  loadMajorCategories(schoolId) {
    wx.cloud.callFunction({
      name: 'queryData',
      data: {
        collection: 'majorCategories',
        where: {
          schoolId: schoolId
        }
      },
      success: res => {
        if (res.result && res.result.success) {
          this.setData({
            majorCategories: res.result.data
          })
        }
      },
      fail: err => {
        console.error('获取专业分类失败：', err)
      }
    })
  },

  /**
   * 切换选项卡
   */
  switchTab(e) {
    const tab = e.currentTarget.dataset.tab
    this.setData({
      currentTab: tab
    })

    // 如果切换到分数线选项卡，加载分数数据
    if (tab === 'score' && this.data.scores.length === 0) {
      this.loadScores()
    }
    
    // 如果切换到专业信息，确保已加载专业数据
    if (tab === 'major' && (!this.data.school.majors || this.data.school.majors.length === 0)) {
      this.loadMajorData()
    }
  },

  /**
   * 加载分数线数据
   */
  loadScores() {
    const { id } = this.data
    const year = this.data.yearIndex === 0 ? '' : this.data.years[this.data.yearIndex].replace('年', '')
    
    wx.showLoading({
      title: '加载中...'
    })

    const where = {
      schoolId: id
    }
    
    if (year) {
      where.year = year
    }

    wx.cloud.callFunction({
      name: 'queryData',
      data: {
        collection: 'scores',
        where: where
      },
      success: res => {
        wx.hideLoading()
        if (res.result && res.result.success) {
          this.setData({
            scores: res.result.data
          })
        } else {
          wx.showToast({
            title: '获取分数线数据失败',
            icon: 'none'
          })
          console.error('获取分数数据失败:', res)
        }
      },
      fail: err => {
        wx.hideLoading()
        console.error('获取分数数据失败：', err)
        wx.showToast({
          title: '获取失败，请重试',
          icon: 'none'
        })
      }
    })
  },

  /**
   * 年份变化
   */
  onYearChange(e) {
    this.setData({
      yearIndex: e.detail.value
    })
    this.loadScores()
  },

  /**
   * 检查是否已收藏
   */
  checkIfCollected(schoolId) {
    if (!app.globalData.isLoggedIn) return

    const db = wx.cloud.database()
    db.collection('collections').where({
      userId: app.globalData.userInfo._id,
      type: 'school',
      targetId: schoolId
    }).count().then(res => {
      this.setData({
        isCollected: res.total > 0
      })
    })
  },

  /**
   * 切换收藏状态
   */
  toggleCollect() {
    if (!app.globalData.isLoggedIn) {
      wx.showModal({
        title: '提示',
        content: '请先登录',
        confirmText: '去登录',
        success: res => {
          if (res.confirm) {
            wx.navigateTo({
              url: '/pages/login/login'
            })
          }
        }
      })
      return
    }

    const { id, isCollected } = this.data
    
    wx.showLoading({
      title: isCollected ? '取消收藏中...' : '收藏中...'
    })

    const db = wx.cloud.database()
    
    if (isCollected) {
      // 取消收藏
      db.collection('collections').where({
        userId: app.globalData.userInfo._id,
        type: 'school',
        targetId: id
      }).remove().then(res => {
        wx.hideLoading()
        if (res.stats.removed > 0) {
          this.setData({
            isCollected: false
          })
          wx.showToast({
            title: '已取消收藏',
            icon: 'success'
          })
        } else {
          wx.showToast({
            title: '操作失败，请重试',
            icon: 'none'
          })
        }
      }).catch(err => {
        wx.hideLoading()
        console.error('取消收藏失败：', err)
        wx.showToast({
          title: '操作失败，请重试',
          icon: 'none'
        })
      })
    } else {
      // 添加收藏
      db.collection('collections').add({
        data: {
          userId: app.globalData.userInfo._id,
          type: 'school',
          targetId: id,
          createTime: db.serverDate()
        }
      }).then(res => {
        wx.hideLoading()
        this.setData({
          isCollected: true
        })
        wx.showToast({
          title: '已收藏',
          icon: 'success'
        })
      }).catch(err => {
        wx.hideLoading()
        console.error('添加收藏失败：', err)
        wx.showToast({
          title: '操作失败，请重试',
          icon: 'none'
        })
      })
    }
  },

  /**
   * 查看政策详情
   */
  viewPolicy(e) {
    const id = e.currentTarget.dataset.id
    wx.navigateTo({
      url: `/pages/policy/detail/detail?id=${id}`
    })
  },

  /**
   * 查看专业详情
   */
  viewMajor(e) {
    const id = e.currentTarget.dataset.id
    wx.navigateTo({
      url: `/pages/major/detail/detail?id=${id}`
    })
  },

  /**
   * 打开网站
   */
  openWebsite() {
    const { website } = this.data.school
    wx.setClipboardData({
      data: website,
      success: () => {
        wx.showToast({
          title: '网址已复制',
          icon: 'success'
        })
      }
    })
  },

  /**
   * 拨打电话
   */
  makePhoneCall() {
    const { phone } = this.data.school
    wx.makePhoneCall({
      phoneNumber: phone
    })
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
    const { school } = this.data
    return {
      title: `${school.name} - 退役军人考研推荐院校`,
      path: `/pages/school/detail/detail?id=${school._id}`
    }
  },

  /**
   * 加载学校专业数据
   */
  loadMajorData() {
    const { id } = this.data
    
    wx.showLoading({
      title: '加载专业数据...'
    })
    
    wx.cloud.callFunction({
      name: 'queryData',
      data: {
        collection: 'majors',
        where: {
          schoolId: id
        }
      },
      success: res => {
        wx.hideLoading()
        if (res.result && res.result.success) {
          this.setData({
            'school.majors': res.result.data
          })
        } else {
          console.error('获取专业数据失败:', res)
        }
      },
      fail: err => {
        wx.hideLoading()
        console.error('获取专业数据失败：', err)
      }
    })
  },
}) 