// pages/admin/policy/policy.js
import { localDB } from '../../../utils/localData'

Page({

  /**
   * 页面的初始数据
   */
  data: {
    policies: [],
    currentPolicy: null,
    showModal: false,
    modalTitle: '添加政策',
    categories: ['招生', '专项', '奖学金', '国家政策', '学校政策']
  },

  /**
   * 生命周期函数--监听页面加载
   */
  onLoad(options) {
    // 检查管理员权限
    const admin = wx.getStorageSync('adminToken')
    if (!admin || !admin.id) {
      wx.redirectTo({ 
        url: '/pages/admin/login/login',
        success: () => {
          wx.showToast({
            title: '请先登录管理员账户',
            icon: 'none'
          })
        }
      })
      return
    }
    
    this.loadPolicies()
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
    this.loadPolicies()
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

  },

  // 加载政策列表
  loadPolicies() {
    const policies = localDB.getPolicies()
    this.setData({ policies })
  },
  
  // 显示添加政策弹窗
  showAddModal() {
    const now = new Date()
    const dateStr = now.toISOString().split('T')[0]
    
    this.setData({
      showModal: true,
      modalTitle: '添加政策',
      currentPolicy: { 
        title: '', 
        date: dateStr, 
        category: '招生', 
        content: '' 
      }
    })
  },
  
  // 显示编辑政策弹窗
  showEditModal(e) {
    const { id } = e.currentTarget.dataset
    const policy = this.data.policies.find(p => p.id === id)
    
    this.setData({
      showModal: true,
      modalTitle: '编辑政策',
      currentPolicy: { ...policy }
    })
  },
  
  // 处理输入变化
  handleInput(e) {
    const { field } = e.currentTarget.dataset
    const { currentPolicy } = this.data
    currentPolicy[field] = e.detail.value
    this.setData({ currentPolicy })
  },
  
  // 处理分类选择
  handleCategoryChange(e) {
    const { currentPolicy } = this.data
    currentPolicy.category = e.detail.value
    this.setData({ currentPolicy })
  },
  
  // 保存政策信息
  savePolicy() {
    const { currentPolicy } = this.data
    
    if (!currentPolicy.title) {
      wx.showToast({ 
        title: '请输入政策标题', 
        icon: 'none' 
      })
      return
    }
    
    if (!currentPolicy.content) {
      wx.showToast({ 
        title: '请输入政策内容', 
        icon: 'none' 
      })
      return
    }
    
    if (currentPolicy.id) {
      // 更新现有政策
      localDB.updatePolicy(currentPolicy.id, currentPolicy)
    } else {
      // 添加新政策
      localDB.addPolicy(currentPolicy)
    }
    
    this.setData({ showModal: false })
    this.loadPolicies()
    
    wx.showToast({ 
      title: '保存成功', 
      icon: 'success' 
    })
  },
  
  // 删除政策
  deletePolicy(e) {
    const { id } = e.currentTarget.dataset
    
    wx.showModal({
      title: '确认删除',
      content: '确定要删除这条政策吗？',
      success: (res) => {
        if (res.confirm) {
          localDB.deletePolicy(id)
          this.loadPolicies()
          
          wx.showToast({ 
            title: '删除成功', 
            icon: 'success' 
          })
        }
      }
    })
  },
  
  // 关闭弹窗
  closeModal() {
    this.setData({ showModal: false })
  },
  
  // 查看政策详情
  viewPolicy(e) {
    const { id } = e.currentTarget.dataset
    wx.navigateTo({
      url: `/pages/policy/detail/detail?id=${id}`
    })
  }
})