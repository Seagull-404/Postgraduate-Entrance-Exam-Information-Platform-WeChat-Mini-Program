const app = getApp()

Page({

  /**
   * 页面的初始数据
   */
  data: {
    policyId: '',
    policy: null,
    isLoading: true,
    isError: false
  },

  /**
   * 生命周期函数--监听页面加载
   */
  onLoad(options) {
    if (options.id) {
      this.setData({
        policyId: options.id
      })
      this.loadPolicyDetail()
    } else {
      this.setData({
        isLoading: false,
        isError: true
      })
      wx.showToast({
        title: '参数错误',
        icon: 'none'
      })
    }
  },

  /**
   * 加载政策详情
   */
  loadPolicyDetail() {
    this.setData({
      isLoading: true,
      isError: false
    })

    wx.cloud.callFunction({
      name: 'getPolicyDetail',
      data: {
        id: this.data.policyId
      },
      success: res => {
        if (res.result.code === 0) {
          this.setData({
            policy: res.result.data,
            isLoading: false
          })
          
          // 设置页面标题
          wx.setNavigationBarTitle({
            title: res.result.data.title || '政策详情'
          })
        } else {
          this.setData({
            isLoading: false,
            isError: true
          })
          wx.showToast({
            title: res.result.message || '获取详情失败',
            icon: 'none'
          })
        }
      },
      fail: err => {
        console.error('获取政策详情失败：', err)
        this.setData({
          isLoading: false,
          isError: true
        })
        wx.showToast({
          title: '获取详情失败，请重试',
          icon: 'none'
        })
      }
    })
  },

  /**
   * 重试加载
   */
  retryLoad() {
    this.loadPolicyDetail()
  },

  /**
   * 分享政策
   */
  onShareAppMessage() {
    if (this.data.policy) {
      return {
        title: this.data.policy.title,
        path: `/pages/policy/detail/detail?id=${this.data.policyId}`
      }
    }
    return {
      title: '退役士兵考研政策',
      path: '/pages/policy/policy'
    }
  }
}) 