// index.js
const defaultAvatarUrl = 'https://mmbiz.qpic.cn/mmbiz/icTdbqWNOwNRna42FI242Lcia07jQodd2FJGIYQfG0LAJGFxM4FbnQP6yfMxBgJ0F3YRqJCJ1aPAK2dQagdusBZg/0'
const app = getApp()
const { dbUtil, collections } = require('../../utils/dbUtil')

Page({
  data: {
    motto: 'Hello World',
    userInfo: {
      avatarUrl: defaultAvatarUrl,
      nickName: '',
    },
    hasUserInfo: false,
    canIUseGetUserProfile: wx.canIUse('getUserProfile'),
    canIUseNicknameComp: wx.canIUse('input.type.nickname'),
    banners: [],
    policies: [],
    schools: [],
    majors: [],
    hotExperiences: [],
    isInitializing: false,
    // 搜索相关
    searchKeyword: '',
    searchType: 'school', // 默认搜索院校
    searchResults: [],
    showSearchResults: false
  },
  bindViewTap() {
    wx.navigateTo({
      url: '../logs/logs'
    })
  },
  onChooseAvatar(e) {
    const { avatarUrl } = e.detail
    const { nickName } = this.data.userInfo
    this.setData({
      "userInfo.avatarUrl": avatarUrl,
      hasUserInfo: nickName && avatarUrl && avatarUrl !== defaultAvatarUrl,
    })
  },
  onInputChange(e) {
    const nickName = e.detail.value
    const { avatarUrl } = this.data.userInfo
    this.setData({
      "userInfo.nickName": nickName,
      hasUserInfo: nickName && avatarUrl && avatarUrl !== defaultAvatarUrl,
    })
  },
  getUserProfile(e) {
    // 推荐使用wx.getUserProfile获取用户信息，开发者每次通过该接口获取用户个人信息均需用户确认，开发者妥善保管用户快速填写的头像昵称，避免重复弹窗
    wx.getUserProfile({
      desc: '展示用户信息', // 声明获取用户个人信息后的用途，后续会展示在弹窗中，请谨慎填写
      success: (res) => {
        console.log(res)
        this.setData({
          userInfo: res.userInfo,
          hasUserInfo: true
        })
      }
    })
  },
  onLoad: function() {
    // 确保云初始化完成
    if (!app.globalData.cloudInit) {
      try {
        wx.cloud.init({
          env: 'cloud1-8gqs074oe0b9c231',
          traceUser: true
        })
        app.globalData.cloudInit = true
        console.log('页面内初始化云环境成功')
      } catch (e) {
        console.error('页面内初始化云环境失败:', e)
      }
    }
    
    // 然后再使用云相关功能
    this.loadData()
  },
  loadData: function() {
    this.loadBanners()
    this.loadPolicies()
    this.loadSchools()
    this.loadMajors()
    this.loadHotExperiences()
  },
  // 初始化数据库
  initDatabase: function() {
    if (this.data.isInitializing) return
    
    wx.showModal({
      title: '初始化数据库',
      content: '确定要初始化数据库吗？这将创建必要的集合和数据。首次使用系统时必须进行此操作。',
      success: (res) => {
        if (res.confirm) {
          this.setData({ isInitializing: true })
          
          wx.showLoading({
            title: '初始化中...',
          })
          
          console.log('开始调用initData云函数...')
          
          wx.cloud.callFunction({
            name: 'initData',
            data: {}
          })
          .then(res => {
            console.log('云函数返回完整结果:', JSON.stringify(res))
            wx.hideLoading()
            
            // 处理结果时，首先检查是否有result字段
            if (res && res.result) {
              if (res.result.success) {
                wx.showToast({
                  title: '初始化成功',
                  icon: 'success'
                })
                
                // 重新加载数据
                this.loadPolicies()
                this.loadSchools()
                this.loadMajors()
                this.loadHotExperiences()
              } else {
                // 初始化失败，显示错误信息
                const errorMsg = res.result.error ? (res.result.error.message || JSON.stringify(res.result.error)) : (res.result.message || '未知错误')
                wx.showToast({
                  title: '初始化失败: ' + errorMsg,
                  icon: 'none',
                  duration: 3000
                })
                console.error('初始化失败返回结果:', res)
              }
            } else {
              // 没有result字段或其他问题
              wx.showToast({
                title: '初始化失败: 返回结果异常',
                icon: 'none'
              })
              console.error('初始化失败，返回结果异常:', res)
            }
          })
          .catch(err => {
            console.error('初始化数据失败，错误详情:', err)
            wx.hideLoading()
            
            wx.showToast({
              title: '初始化失败: ' + (err.message || '未知错误'),
              icon: 'none'
            })
          })
          .finally(() => {
            this.setData({ isInitializing: false })
          })
        }
      }
    })
  },
  // 加载轮播图数据
  loadBanners: function() {
    this.setData({
      banners: [
        {
          id: 'b001',
          imageUrl: '/images/banner1.png',
          linkType: 'page',
          linkUrl: '/pages/policy/policy'
        },
        {
          id: 'b002',
          imageUrl: '/images/banner2.png',
          linkType: 'page',
          linkUrl: '/pages/school/school'
        },
        {
          id: 'b003',
          imageUrl: '/images/banner3.png',
          linkType: 'page',
          linkUrl: '/pages/experience/experience'
        }
      ]
    })
  },
  // 加载政策数据
  loadPolicies: function() {
    dbUtil.policy.getAll()
      .then(res => {
        if (res.result && res.result.data) {
          this.setData({
            policies: res.result.data.slice(0, 5) // 取前5个政策
          })
        }
      })
      .catch(err => {
        console.error('加载政策失败:', err)
        const { localDB } = require('../../utils/localData');
        const policies = localDB.getPolicies();
        this.setData({
          policies: policies.slice(0, 5) // 取前5个政策
        });
      })
  },
  // 加载院校数据
  loadSchools: function() {
    dbUtil.school.getAll()
      .then(res => {
        if (res.result && res.result.data) {
          this.setData({
            schools: res.result.data.slice(0, 5) // 取前5个学校
          })
        }
      })
      .catch(err => {
        console.error('加载学校失败:', err)
        const { localDB } = require('../../utils/localData');
        const schools = localDB.getSchools();
        this.setData({
          schools: schools.slice(0, 5) // 取前5个学校
        });
      })
  },
  // 加载专业数据
  loadMajors: function() {
    dbUtil.major.getAll()
      .then(res => {
        if (res.result && res.result.data) {
          this.setData({
            majors: res.result.data.slice(0, 5) // 取前5个专业
          })
        }
      })
      .catch(err => {
        console.error('加载专业失败:', err)
        const { localDB } = require('../../utils/localData');
        const majors = localDB.getMajors();
        this.setData({
          majors: majors.slice(0, 5) // 取前5个专业
        });
      })
  },
  // 加载热门经验分享
  loadHotExperiences: function() {
    dbUtil.experience.getHot(3)
      .then(res => {
        if (res.result && res.result.data) {
          // 格式化日期和确保用户信息正确显示
          const formattedExperiences = res.result.data.map(item => {
            // 格式化日期
            const date = new Date(item.createTime);
            const year = date.getFullYear();
            const month = date.getMonth() + 1;
            const day = date.getDate();
            const formattedDate = `${year}-${month < 10 ? '0' + month : month}-${day < 10 ? '0' + day : day}`;
            
            return {
              ...item,
              createTime: formattedDate,
              author: item.author || '用户',
              avatar: item.avatar || '/images/avatar/default.png',
              likes: item.likes || 0
            };
          });
          
          this.setData({
            hotExperiences: formattedExperiences
          })
        }
      })
      .catch(err => {
        console.error('加载热门经验失败:', err)
      })
  },
  // 导航到政策页面
  navigateToPolicy: function() {
    wx.navigateTo({
      url: '/pages/policy/policy'
    })
  },
  // 导航到院校页面
  navigateToSchool: function() {
    wx.switchTab({
      url: '/pages/school/school'
    })
  },
  // 导航到分数页面 (导航到院校页面)
  navigateToScore: function() {
    wx.navigateTo({
      url: '/pages/score/score'
    })
  },
  // 导航到专业库页面
  navigateToMajor: function() {
    wx.navigateTo({
      url: '/pages/major/major'
    })
  },
  // 导航到经验分享页面
  navigateToExperience: function() {
    wx.switchTab({
      url: '/pages/experience/experience'
    })
  },
  // 查看政策详情
  viewPolicy: function(e) {
    const id = e.currentTarget.dataset.id
    wx.navigateTo({
      url: `/pages/policy/detail/detail?id=${id}`
    })
  },
  // 查看院校详情
  viewSchool: function(e) {
    const id = e.currentTarget.dataset.id
    wx.navigateTo({
      url: `/pages/school/detail/detail?id=${id}`
    })
  },
  // 查看专业详情
  viewMajor: function(e) {
    const id = e.currentTarget.dataset.id
    wx.navigateTo({
      url: `/pages/major/detail/detail?id=${id}`
    })
  },
  // 查看经验详情
  viewExperience: function(e) {
    const id = e.currentTarget.dataset.id
    wx.navigateTo({
      url: `/pages/experience/detail/detail?id=${id}`
    })
  },
  // 搜索输入
  onSearchInput: function(e) {
    this.setData({
      searchKeyword: e.detail.value,
      showSearchResults: false
    })
  },
  // 切换搜索类型
  switchSearchType: function(e) {
    const type = e.currentTarget.dataset.type
    this.setData({
      searchType: type,
      showSearchResults: false
    })
  },
  // 执行搜索
  onSearch: function(e) {
    const keyword = e.detail ? e.detail.value : this.data.searchKeyword
    if (!keyword.trim()) {
      return
    }

    wx.showLoading({
      title: '搜索中...',
    })

    // 同时搜索院校和政策
    this.searchBoth(keyword)
  },
  // 搜索院校和政策
  searchBoth: function(keyword) {
    const promises = [
      this.searchSchoolsPromise(keyword),
      this.searchPoliciesPromise(keyword)
    ]

    Promise.all(promises)
      .then(([schoolResults, policyResults]) => {
        wx.hideLoading()
        
        const totalResults = {
          schools: schoolResults,
          policies: policyResults
        }
        
        // 跳转到搜索结果页面
        wx.navigateTo({
          url: `/pages/search/search?keyword=${keyword}&results=${encodeURIComponent(JSON.stringify(totalResults))}`
        })
      })
      .catch(err => {
        wx.hideLoading()
        console.error('搜索失败:', err)
        wx.showToast({
          title: '搜索失败，请重试',
          icon: 'none'
        })
      })
  },
  // 搜索院校(Promise版本)
  searchSchoolsPromise: function(keyword) {
    // 构建查询条件，使用正则表达式进行模糊搜索
    const where = {
      name: dbUtil.db.RegExp({
        regexp: keyword,
        options: 'i' // 不区分大小写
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
          console.error('搜索院校失败:', err)
          resolve([]) // 即使失败也返回空数组，不中断整体搜索
        })
    })
  },
  // 搜索政策(Promise版本)
  searchPoliciesPromise: function(keyword) {
    // 构建查询条件，使用正则表达式进行模糊搜索
    const where = {
      title: dbUtil.db.RegExp({
        regexp: keyword,
        options: 'i' // 不区分大小写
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
          resolve([]) // 即使失败也返回空数组，不中断整体搜索
        })
    })
  },
  // 添加onShow函数，在每次页面显示时检查全局登录状态
  onShow: function() {
    // 从app获取登录状态
    const app = getApp();
    if (app.globalData.isLogin) {
      this.setData({
        hasUserInfo: true,
        userInfo: app.globalData.userInfo
      });
    }
  },
})
