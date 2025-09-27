const { dbUtil, collections } = require('../../../utils/dbUtil')
const app = getApp()

Page({
  /**
   * 页面的初始数据
   */
  data: {
    title: '',
    content: '',
    school: '',
    major: '',
    schools: [],
    majors: [],
    isSubmitting: false
  },

  /**
   * 生命周期函数--监听页面加载
   */
  onLoad: function (options) {
    // 检查用户是否登录
    if (!app.globalData.userInfo) {
      wx.showModal({
        title: '提示',
        content: '请先登录后再发布经验',
        showCancel: false,
        success: () => {
          wx.switchTab({
            url: '/pages/user/user'
          })
        }
      })
      return
    }
    
    this.loadSchoolsAndMajors()
  },

  /**
   * 加载学校和专业数据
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
   * 标题输入事件
   */
  onTitleInput: function(e) {
    this.setData({
      title: e.detail.value
    })
  },

  /**
   * 内容输入事件
   */
  onContentInput: function(e) {
    this.setData({
      content: e.detail.value
    })
  },

  /**
   * 选择学校
   */
  onSchoolChange: function(e) {
    const index = e.detail.value
    this.setData({
      school: this.data.schools[index]
    })
  },

  /**
   * 选择专业
   */
  onMajorChange: function(e) {
    const index = e.detail.value
    this.setData({
      major: this.data.majors[index]
    })
  },

  /**
   * 提交表单
   */
  submitForm: function() {
    // 表单验证
    if (!this.data.title.trim()) {
      wx.showToast({
        title: '请输入标题',
        icon: 'none'
      })
      return
    }
    
    if (!this.data.content.trim()) {
      wx.showToast({
        title: '请输入内容',
        icon: 'none'
      })
      return
    }
    
    if (!this.data.school) {
      wx.showToast({
        title: '请选择学校',
        icon: 'none'
      })
      return
    }
    
    if (!this.data.major) {
      wx.showToast({
        title: '请选择专业',
        icon: 'none'
      })
      return
    }
    
    // 检查用户是否登录
    if (!app.globalData.userInfo) {
      wx.showToast({
        title: '请先登录后再发布',
        icon: 'none'
      })
      return
    }
    
    // 防止重复提交
    if (this.data.isSubmitting) return
    
    this.setData({ isSubmitting: true })
    
    // 准备数据
    const experienceData = {
      title: this.data.title,
      content: this.data.content,
      school: this.data.school,
      major: this.data.major,
      author: app.globalData.userInfo.nickName || '',
      avatar: app.globalData.userInfo.avatarUrl || '',
      createTime: new Date().toISOString(),
      likes: 0
    }
    
    console.log('提交经验数据:', experienceData)
    
    // 提交到数据库
    dbUtil.experience.add(experienceData)
      .then(res => {
        if (res.result.success) {
          wx.showToast({
            title: '发布成功',
            icon: 'success'
          })
          
          // 延迟返回
          setTimeout(() => {
            wx.navigateBack()
          }, 1500)
        } else {
          throw new Error(res.result.message || '发布失败')
        }
      })
      .catch(err => {
        console.error('发布经验失败:', err)
        wx.showToast({
          title: '发布失败，请重试',
          icon: 'none'
        })
      })
      .finally(() => {
        this.setData({ isSubmitting: false })
      })
  },

  /**
   * 取消
   */
  cancel: function() {
    wx.navigateBack()
  }
}) 