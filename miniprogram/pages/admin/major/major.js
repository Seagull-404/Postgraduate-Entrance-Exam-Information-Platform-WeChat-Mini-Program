// pages/admin/major/major.js
import { localDB } from '../../../utils/localData'

Page({

  /**
   * 页面的初始数据
   */
  data: {
    majors: [],
    schools: [],
    currentMajor: null,
    showModal: false,
    modalTitle: '添加专业',
    selectedSchools: []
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
    
    this.loadMajors()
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
    this.loadMajors()
    this.loadSchools()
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

  // 加载专业列表
  loadMajors() {
    const majors = localDB.getMajors()
    this.setData({ majors })
  },
  
  // 加载学校列表
  loadSchools() {
    const schools = localDB.getSchools()
    this.setData({ schools })
  },
  
  // 显示添加专业弹窗
  showAddModal() {
    this.setData({
      showModal: true,
      modalTitle: '添加专业',
      currentMajor: { 
        name: '', 
        category: '', 
        schools: [] 
      },
      selectedSchools: []
    })
  },
  
  // 显示编辑专业弹窗
  showEditModal(e) {
    const { id } = e.currentTarget.dataset
    const major = this.data.majors.find(m => m.id === id)
    
    this.setData({
      showModal: true,
      modalTitle: '编辑专业',
      currentMajor: { ...major },
      selectedSchools: major.schools || []
    })
  },
  
  // 处理输入变化
  handleInput(e) {
    const { field } = e.currentTarget.dataset
    const { currentMajor } = this.data
    currentMajor[field] = e.detail.value
    this.setData({ currentMajor })
  },
  
  // 处理学校选择
  handleSchoolSelect(e) {
    const { id } = e.currentTarget.dataset
    let { selectedSchools } = this.data
    
    const index = selectedSchools.indexOf(id)
    if (index > -1) {
      selectedSchools.splice(index, 1)
    } else {
      selectedSchools.push(id)
    }
    
    const { currentMajor } = this.data
    currentMajor.schools = [...selectedSchools]
    
    this.setData({ 
      selectedSchools,
      currentMajor
    })
  },
  
  // 保存专业信息
  saveMajor() {
    const { currentMajor } = this.data
    
    if (!currentMajor.name) {
      wx.showToast({ 
        title: '请输入专业名称', 
        icon: 'none' 
      })
      return
    }
    
    if (!currentMajor.category) {
      wx.showToast({ 
        title: '请输入专业类别', 
        icon: 'none' 
      })
      return
    }
    
    if (currentMajor.id) {
      // 更新现有专业
      localDB.updateMajor(currentMajor.id, currentMajor)
    } else {
      // 添加新专业
      localDB.addMajor(currentMajor)
    }
    
    this.setData({ showModal: false })
    this.loadMajors()
    
    wx.showToast({ 
      title: '保存成功', 
      icon: 'success' 
    })
  },
  
  // 删除专业
  deleteMajor(e) {
    const { id } = e.currentTarget.dataset
    
    wx.showModal({
      title: '确认删除',
      content: '确定要删除这个专业吗？',
      success: (res) => {
        if (res.confirm) {
          localDB.deleteMajor(id)
          this.loadMajors()
          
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
  
  // 获取学校名称
  getSchoolNames(schoolIds) {
    if (!schoolIds || !schoolIds.length) return '无关联学校'
    
    const schoolNames = this.data.schools
      .filter(s => schoolIds.includes(s.id))
      .map(s => s.name)
    
    return schoolNames.join(', ')
  }
})