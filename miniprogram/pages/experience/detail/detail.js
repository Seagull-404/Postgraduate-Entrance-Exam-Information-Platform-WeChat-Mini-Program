const { dbUtil, collections } = require('../../../utils/dbUtil')
const app = getApp()

Page({
  /**
   * 页面的初始数据
   */
  data: {
    id: '',
    experience: null,
    loading: true,
    comments: [],
    commentContent: '',
    relatedExperiences: []
  },

  /**
   * 生命周期函数--监听页面加载
   */
  onLoad: function (options) {
    if (options.id) {
      this.setData({ id: options.id })
      this.loadExperienceDetail(options.id)
    } else {
      wx.showToast({
        title: '参数错误',
        icon: 'none'
      })
      setTimeout(() => {
        wx.navigateBack()
      }, 1500)
    }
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
   * 加载经验详情
   */
  loadExperienceDetail: function(id) {
    this.setData({ loading: true })
    
    dbUtil.getById(collections.EXPERIENCES, id)
      .then(res => {
        let expData = res.data;
        
        // 确保显示正确的用户信息
        expData.author = expData.author || '用户';
        expData.avatar = expData.avatar || '/images/avatar/default.png';
        
        // 格式化日期
        expData.createTime = this.formatDate(expData.createTime);
        
        this.setData({
          experience: expData,
          loading: false
        })
        
        // 加载相关评论
        this.loadComments(id)
        
        // 加载相关经验
        this.loadRelatedExperiences(res.data.school, res.data.major, id)
      })
      .catch(err => {
        console.error('加载经验详情失败:', err)
        this.setData({ loading: false })
        
        // 检查是否是文档不存在的错误
        if (err && err.toString().indexOf('cannot find document') > -1) {
          wx.showToast({
            title: '该经验分享不存在或已被删除',
            icon: 'none',
            duration: 2000
          })
          
          // 2秒后返回上一页
          setTimeout(() => {
            wx.navigateBack()
          }, 2000)
        } else {
          wx.showToast({
            title: '加载失败，请重试',
            icon: 'none'
          })
        }
      })
  },

  /**
   * 加载评论
   */
  loadComments: function(experienceId) {
    // 假设有一个comments集合
    dbUtil.query(collections.COMMENTS, { experienceId }, 1, 100)
      .then(res => {
        this.setData({
          comments: res.data
        })
      })
      .catch(err => {
        console.error('加载评论失败:', err)
      })
  },

  /**
   * 加载相关经验
   */
  loadRelatedExperiences: function(school, major, currentId) {
    // 构建查询条件
    const where = {
      _id: wx.cloud.database().command.neq(currentId)
    }
    
    if (school) {
      where.school = school
    }
    
    if (major) {
      where.major = major
    }
    
    dbUtil.queryViaCloud(collections.EXPERIENCES, where, { likes: 'desc' }, 1, 3)
      .then(res => {
        // 格式化相关经验的日期
        const formattedData = res.result.data.map(item => ({
          ...item,
          createTime: this.formatDate(item.createTime),
          author: item.author || '用户',
          likes: item.likes || 0
        }));
        
        this.setData({
          relatedExperiences: formattedData
        })
      })
      .catch(err => {
        console.error('加载相关经验失败:', err)
      })
  },

  /**
   * 评论输入事件
   */
  onCommentInput: function(e) {
    this.setData({
      commentContent: e.detail.value
    })
  },

  /**
   * 提交评论
   */
  submitComment: function() {
    if (!app.globalData.userInfo) {
      wx.showToast({
        title: '请先登录',
        icon: 'none'
      })
      return
    }
    
    if (!this.data.commentContent.trim()) {
      wx.showToast({
        title: '请输入评论内容',
        icon: 'none'
      })
      return
    }
    
    const commentData = {
      experienceId: this.data.id,
      content: this.data.commentContent,
      author: app.globalData.userInfo.nickName,
      avatar: app.globalData.userInfo.avatarUrl,
      createTime: new Date().toISOString()
    }
    
    // 添加评论
    dbUtil.add(collections.COMMENTS, commentData)
      .then(() => {
        wx.showToast({
          title: '评论成功',
          icon: 'success'
        })
        
        // 清空输入框
        this.setData({
          commentContent: ''
        })
        
        // 重新加载评论
        this.loadComments(this.data.id)
      })
      .catch(err => {
        console.error('提交评论失败:', err)
        wx.showToast({
          title: '评论失败，请重试',
          icon: 'none'
        })
      })
  },

  /**
   * 点赞
   */
  likeExperience: function() {
    if (!app.globalData.userInfo) {
      wx.showToast({
        title: '请先登录',
        icon: 'none'
      })
      return
    }
    
    dbUtil.experience.like(this.data.id)
      .then(res => {
        if (res.result.success) {
          // 更新本地数据
          this.setData({
            'experience.likes': (this.data.experience.likes || 0) + 1
          })
          
          wx.showToast({
            title: '点赞成功',
            icon: 'success'
          })
        }
      })
      .catch(err => {
        console.error('点赞失败:', err)
        wx.showToast({
          title: '点赞失败，请重试',
          icon: 'none'
        })
      })
  },

  /**
   * 查看相关经验
   */
  viewRelatedExperience: function(e) {
    const id = e.currentTarget.dataset.id
    wx.navigateTo({
      url: `/pages/experience/detail/detail?id=${id}`
    })
  },

  /**
   * 分享
   */
  onShareAppMessage: function () {
    return {
      title: this.data.experience ? this.data.experience.title : '考研经验分享',
      path: `/pages/experience/detail/detail?id=${this.data.id}`
    }
  }
}) 