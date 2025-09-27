import { localDB } from '../../../utils/localData'

const app = getApp()

const db = wx.cloud.database()
const schoolCollection = db.collection('schools')
const _ = db.command
const MAX_LIMIT = 10 // 修改为符合分页组件的数量

// 区域数据 - 简化版，实际使用可以导入完整的省市区数据
const REGION_DATA = [
  {
    name: '北京市',
    code: '110000',
    children: [
      {
        name: '北京市',
        code: '110100',
        children: [
          { name: '东城区', code: '110101' },
          { name: '西城区', code: '110102' },
          { name: '朝阳区', code: '110105' },
          { name: '海淀区', code: '110108' }
        ]
      }
    ]
  },
  {
    name: '上海市',
    code: '310000',
    children: [
      {
        name: '上海市',
        code: '310100',
        children: [
          { name: '黄浦区', code: '310101' },
          { name: '徐汇区', code: '310104' },
          { name: '静安区', code: '310105' },
          { name: '浦东新区', code: '310115' }
        ]
      }
    ]
  },
  {
    name: '广东省',
    code: '440000',
    children: [
      {
        name: '广州市',
        code: '440100',
        children: [
          { name: '越秀区', code: '440104' },
          { name: '海珠区', code: '440105' }
        ]
      },
      {
        name: '深圳市',
        code: '440300',
        children: [
          { name: '福田区', code: '440304' },
          { name: '南山区', code: '440305' }
        ]
      }
    ]
  }
];

// Helper to format date (can be moved to utils/util.js)
function formatDate(timestamp) {
  if (!timestamp) return '未知';
  const date = new Date(timestamp);
  const year = date.getFullYear();
  const month = (date.getMonth() + 1).toString().padStart(2, '0');
  const day = date.getDate().toString().padStart(2, '0');
  const hours = date.getHours().toString().padStart(2, '0');
  const minutes = date.getMinutes().toString().padStart(2, '0');
  return `${year}-${month}-${day} ${hours}:${minutes}`;
}

// Simple Debounce Implementation
function debounce(func, wait = 300) {
  let timeout; // Closure to hold the timer ID
  return function executedFunction(...args) {
    const later = () => {
      clearTimeout(timeout);
      func.apply(this, args);
    };
    clearTimeout(timeout);
    timeout = setTimeout(later, wait);
  };
}

// 捕获全局错误
const originalPage = Page;
Page = function(pageConfig) {
  // 为页面的每个函数添加错误捕获
  const methods = ['onLoad', 'onShow', 'onReady', 'onHide', 'onUnload', 'onPullDownRefresh', 'onReachBottom', 'onShareAppMessage'];
  
  methods.forEach(methodName => {
    if (pageConfig[methodName]) {
      const originalMethod = pageConfig[methodName];
      pageConfig[methodName] = function(...args) {
        try {
          return originalMethod.apply(this, args);
        } catch (err) {
          console.error(`Error in ${methodName}:`, err);
          // 可以在这里添加自定义错误处理
          return null;
        }
      };
    }
  });
  
  return originalPage(pageConfig);
};

Page({
  /**
   * 页面的初始数据
   */
  data: {
    schools: [],        // 当前显示的学校列表
    currentPage: 1,     // 当前页码
    totalPages: 1,      // 总页数
    total: 0,           // 总记录数
    pageSize: MAX_LIMIT, // 每页条数
    hasMore: true,      // 是否还有更多数据
    isFirstLoad: true,  // 是否为首次加载（用于显示骨架屏）
    searchKey: '',      // 搜索关键词
    showForm: false,    // 是否显示表单
    isEdit: false,      // 是否为编辑模式
    formData: {         // 表单数据
      name: '',
      type: '',
      region: '',
      address: '',
      phone: '',
      website: '',
      email: '',
      introduction: '',
      features: '',
      logo: '',
      banner: ''
    },
    formErrors: {},     // 表单错误信息
    isSubmitting: false,// 表单提交状态
    
    // 地区相关
    regionData: REGION_DATA,  // 区域数据
    regionArray: ['', '', ''], // 地区选择器数组
    regionIndex: [0, 0, 0],   // 级联选择器索引
    
    schoolTypes: ['全部', '公办学校', '私立学校', '高等院校', '职业学校', '国际学校', '其他'], // 学校类型选项
    typePickerIndex: 0, // 学校类型选择器索引
    sortOptions: ['默认排序', '名称升序', '名称降序', '最近添加'], // 排序选项
    sortIndex: 0,       // 排序选项索引
    showToast: false,   // 是否显示提示框
    toastMessage: '',    // 提示框消息
    hasFilters: false,   // 是否有筛选条件
  },

  /**
   * 生命周期函数--监听页面加载
   */
  onLoad: function (options) {
    // 延迟执行以避免过早调用API
    setTimeout(() => {
      this.resetList();
      
      // 处理直接进入添加页面的情况
      if (options && options.action === 'add') {
        this.showAddForm();
      } else {
        this.loadSchoolList(true); // 首次加载
      }
      
      // 计算是否存在筛选条件
      this.checkHasFilters();
    }, 100);
  },

  /**
   * 生命周期函数--监听页面显示
   */
  onShow: function() {
    // 如果学校列表为空且不在表单状态，尝试加载数据
    if (!this.data.showForm && this.data.schools.length === 0 && !this.data.listLoading) {
      this.loadSchoolList(true);
    }
  },

  /**
   * 生命周期函数--监听页面下拉刷新
   */
  onPullDownRefresh: function() {
    this.resetList();
    this.loadSchoolList(true).finally(() => {
      wx.stopPullDownRefresh();
    });
  },

  /**
   * 生命周期函数--监听页面上拉触底
   */
  onReachBottom: function() {
    if (!this.data.hasMore || this.data.listLoading) return;
    // 通过滚动加载更多
    const nextPage = this.data.currentPage + 1;
    if (nextPage <= this.data.totalPages) {
      this.setData({ currentPage: nextPage });
      this.loadSchoolList(false);
    }
  },
  
  // 分页控制方法
  onPrevPage: function() {
    if (this.data.currentPage > 1) {
      this.setData({
        currentPage: this.data.currentPage - 1
      });
      this.loadSchoolList(true);
    }
  },
  
  onNextPage: function() {
    if (this.data.currentPage < this.data.totalPages) {
      this.setData({
        currentPage: this.data.currentPage + 1
      });
      this.loadSchoolList(true);
    }
  },
  
  onJumpToPage: function(e) {
    const page = parseInt(e.currentTarget.dataset.page);
    if (page !== this.data.currentPage && page >= 1 && page <= this.data.totalPages) {
      this.setData({
        currentPage: page
      });
      this.loadSchoolList(true);
    }
  },

  // 重置列表状态
  resetList: function() {
    this.setData({
      schools: [],
      currentPage: 1,
      hasMore: true,
      listLoading: false,
      isFirstLoad: true
    });
  },

  // ==================
  //      列表逻辑
  // ==================

  /**
   * 加载学校列表
   * @param {boolean} isRefresh 是否为刷新操作（清空并加载第一页）
   */
  loadSchoolList: async function(isRefresh = false) {
    if (this.data.listLoading) return;

    this.setData({ listLoading: true });
    const currentPage = isRefresh ? this.data.currentPage : this.data.currentPage;
    const skip = (currentPage - 1) * this.data.pageSize;

    try {
      const query = this.buildQuery();
      
      // 先获取总数用于分页
      const countResult = await query.count();
      const total = countResult.total;
      const totalPages = Math.ceil(total / this.data.pageSize);
      
      // 根据排序选项设置排序字段和方向
      let orderField = 'createTime';
      let orderDirection = 'desc';
      
      switch (this.data.sortIndex) {
        case 1: // 名称升序
          orderField = 'name';
          orderDirection = 'asc';
          break;
        case 2: // 名称降序
          orderField = 'name';
          orderDirection = 'desc';
          break;
        case 3: // 最近添加
          orderField = 'createTime';
          orderDirection = 'desc';
          break;
      }
      
      // 查询数据
      const res = await query.orderBy(orderField, orderDirection).skip(skip).limit(this.data.pageSize).get();
      
      const newSchools = res.data || [];
      const currentSchools = isRefresh ? [] : this.data.schools;
      const updatedSchools = isRefresh ? newSchools : [...currentSchools, ...newSchools];
      const hasMore = currentPage < totalPages;

      this.setData({
        schools: updatedSchools,
        listLoading: false,
        isFirstLoad: false,
        hasMore,
        total,
        totalPages
      });
    } catch (error) {
      console.error('获取学校列表失败', error);
      this.setData({ 
        listLoading: false,
        isFirstLoad: false,
        hasMore: false
      });
      this.showToast('获取学校列表失败');
    }
  },

  /**
   * 构建查询条件
   */
  buildQuery: function() {
    let query = schoolCollection;
    const searchKey = this.data.searchKey.trim();
    
    if (searchKey) {
      // 使用正则表达式进行模糊查询
      query = query.where({
        name: db.RegExp({
          regexp: searchKey,
          options: 'i', // 不区分大小写
        })
      });
    }
    
    // 添加学校类型筛选
    if (this.data.typePickerIndex > 0) { // 0是"全部"
      const selectedType = this.data.schoolTypes[this.data.typePickerIndex];
      query = query.where({
        type: selectedType
      });
    }
    
    // 添加地区筛选
    if (this.data.regionArray && this.data.regionArray.filter(item => item).length > 0) {
      // 拼接省市区，只包含非空且非"全部"的部分
      const regionParts = this.data.regionArray.filter(part => part && part !== '全部');
      if (regionParts.length > 0) {
        const regionStr = regionParts.join(' ').replace(/(市)\s+\1/g, '$1'); // 去除重复的"市"
        query = query.where({
          region: db.RegExp({
            regexp: regionStr,
            options: 'i'
          })
        });
      }
    }
    
    return query;
  },

  // ==================
  //      搜索逻辑
  // ==================

  /**
   * 检查是否存在筛选条件
   */
  checkHasFilters: function() {
    const hasRegionFilter = this.data.regionArray && this.data.regionArray.length > 0 && this.data.regionArray.some(item => item);
    const hasTypeFilter = this.data.typePickerIndex > 0;
    const hasSortFilter = this.data.sortIndex > 0;
    
    this.setData({
      hasFilters: hasRegionFilter || hasTypeFilter || hasSortFilter
    });
  },

  /**
   * 重置所有筛选条件
   */
  resetFilters: function() {
    this.setData({
      regionArray: [],
      regionIndex: [0, 0, 0],
      typePickerIndex: 0,
      sortIndex: 0,
      hasFilters: false
    });
    
    this.resetList();
    this.loadSchoolList(true);
  },

  /**
   * 清除单个筛选条件
   */
  clearFilter: function(e) {
    const type = e.currentTarget.dataset.type;
    
    if (type === 'region') {
      this.setData({
        regionArray: [],
        regionIndex: [0, 0, 0]
      });
    } else if (type === 'type') {
      this.setData({
        typePickerIndex: 0
      });
    } else if (type === 'sort') {
      this.setData({
        sortIndex: 0
      });
    }
    
    this.checkHasFilters();
    this.resetList();
    this.loadSchoolList(true);
  },

  /**
   * 搜索框输入事件
   */
  onSearchInput: function(e) {
    this.setData({
      searchKey: e.detail.value
    });
  },

  /**
   * 执行搜索 - 添加防抖处理
   */
  searchSchools: debounce(function() {
    this.resetList();
    this.loadSchoolList(true);
  }, 300),

  /**
   * 清除搜索
   */
  clearSearch: function() {
    this.setData({
      searchKey: ''
    });
    this.resetList();
    this.loadSchoolList(true);
  },
  
  /**
   * 类型选择变更
   */
  handleTypeChange: function(e) {
    const index = parseInt(e.detail.value);
    this.setData({
      typePickerIndex: index
    });
    this.checkHasFilters();
    this.resetList();
    this.loadSchoolList(true);
  },
  
  /**
   * 区域选择器列变化处理函数（用于级联效果）
   */
  bindRegionColumnChange: function(e) {
    const { column, value } = e.detail;
    const regionIndex = [...this.data.regionIndex];
    
    regionIndex[column] = value;
    
    // 根据选择的省份更新市列表
    if (column === 0) {
      regionIndex[1] = 0;
      regionIndex[2] = 0;
    }
    
    // 根据选择的城市更新区列表
    if (column === 1) {
      regionIndex[2] = 0;
    }
    
    this.setData({ regionIndex });
  },
  
  /**
   * 级联地区选择变更
   */
  handleRegionChange: function(e) {
    const { value } = e.detail;
    const regionIndex = value;
    
    // 根据选择的索引获取地区名称
    let provinceData = this.data.regionData[regionIndex[0]] || { name: '', children: [] };
    let cityData = provinceData.children[regionIndex[1]] || { name: '', children: [] };
    let districtData = cityData.children[regionIndex[2]] || { name: '' };
    
    const regionArray = [
      provinceData.name,
      cityData.name,
      districtData.name
    ].filter(Boolean);
    
    // 处理地区信息，避免重复如"北京市 北京市"
    let formattedRegion = [];
    let lastPart = '';
    
    regionArray.forEach(part => {
      if (part !== lastPart) {
        formattedRegion.push(part);
        lastPart = part;
      }
    });
    
    const regionStr = formattedRegion.join(' ');
    
    this.setData({
      regionArray: formattedRegion,
      regionIndex,
      'formData.region': regionStr,
      'formErrors.region': '' // 清除错误
    });
    
    this.checkHasFilters();
    
    // 在搜索/筛选模式下，更新地区后立即刷新
    if (!this.data.showForm) {
      this.resetList();
      this.loadSchoolList(true);
    }
  },
  
  /**
   * 排序方式变更
   */
  handleSortChange: function(e) {
    const index = parseInt(e.detail.value);
    this.setData({
      sortIndex: index
    });
    this.checkHasFilters();
    this.resetList();
    this.loadSchoolList(true);
  },
  
  /**
   * 查看学校详情
   */
  viewSchoolDetail: function(e) {
    const schoolId = e.currentTarget.dataset.id;
    wx.navigateTo({
      url: `/pages/school/detail/detail?id=${schoolId}`
    });
  },

  // ==================
  //   添加/编辑表单逻辑
  // ==================

  /**
   * 显示添加表单
   */
  showAddForm: function() {
    this.setData({
      showForm: true,
      isEdit: false,
      formData: {
        name: '',
        type: '',
        region: '',
        address: '',
        phone: '',
        website: '',
        email: '',
        introduction: '',
        features: '',
        logo: '',
        banner: ''
      },
      formErrors: {},
      typePickerIndex: -1,
      regionArray: [],
      regionIndex: [0, 0, 0]
    });
  },

  /**
   * 隐藏表单
   */
  hideForm: function() {
    this.setData({
      showForm: false,
      isEdit: false,
      formData: {
        name: '',
        type: '',
        region: '',
        address: '',
        phone: '',
        website: '',
        email: '',
        introduction: '',
        features: '',
        logo: '',
        banner: ''
      },
      formErrors: {},
      typePickerIndex: 0,
      regionIndex: [0, 0, 0],
      regionArray: ['', '', '']
    });
    
    // 返回列表时检查是否需要刷新数据
    if (this.data.schools.length === 0) {
      this.resetList();
      this.loadSchoolList(true);
    }
  },

  /**
   * 编辑学校
   */
  onEditSchool: function(e) {
    const index = e.currentTarget.dataset.index;
    const school = this.data.schools[index];
    
    // 解析地区字符串为级联选择索引
    const regionArray = school.region ? school.region.split(' ') : [];
    
    // 查找类型在类型列表中的索引
    let typeIndex = -1;
    if (school.type) {
      typeIndex = this.data.schoolTypes.findIndex(type => type === school.type);
    }

    this.setData({
      showForm: true,
      isEdit: true,
      formData: {
        _id: school._id,
        name: school.name || '',
        type: school.type || '',
        region: school.region || '',
        address: school.address || '',
        phone: school.phone || '',
        website: school.website || '',
        email: school.email || '',
        introduction: school.introduction || '',
        features: school.features || '',
        logo: school.logo || '',
        banner: school.banner || ''
      },
      formErrors: {},
      typePickerIndex: typeIndex >= 0 ? typeIndex : -1,
      regionArray
    });
  },

  /**
   * 表单输入变更
   */
  handleInputChange: function(e) {
    const field = e.currentTarget.dataset.field;
    const value = e.detail.value;
    
    this.setData({
      [`formData.${field}`]: value,
      [`formErrors.${field}`]: '' // 清除对应字段的错误信息
    });
  },

  /**
   * 表单验证
   */
  validateForm: function() {
    const { formData } = this.data;
    let formErrors = {};
    let isValid = true;
    
    // 验证必填字段
    if (!formData.name || formData.name.trim() === '') {
      formErrors.name = '请输入学校名称';
      isValid = false;
    }
    
    if (!formData.type || formData.type.trim() === '') {
      formErrors.type = '请选择学校类型';
      isValid = false;
    }
    
    if (!formData.region || formData.region.trim() === '') {
      formErrors.region = '请选择所在地区';
      isValid = false;
    }
    
    if (!formData.logo) {
      formErrors.logo = '请上传学校Logo';
      isValid = false;
    }
    
    this.setData({ formErrors });
    return isValid;
  },

  /**
   * 提交表单
   */
  submitForm: function() {
    // 验证表单
    if (!this.validateForm()) {
      return;
    }

    // 设置提交状态
    this.setData({
      isSubmitting: true
    });

    const formData = this.data.formData;
    const isEdit = this.data.isEdit;

    // 添加创建/更新时间
    const now = new Date().getTime();
    if (isEdit) {
      formData.updateTime = now;
    } else {
      formData.createTime = now;
      formData.updateTime = now;
    }

    // 提交到数据库
    const operation = isEdit
      ? schoolCollection.doc(formData._id).update({
          data: (() => {
            // 创建一个不包含_id的新对象
            const { _id, ...dataWithoutId } = formData;
            return dataWithoutId;
          })()
        })
      : schoolCollection.add({
          data: { ...formData }
        });

    operation
      .then(res => {
        // 显示成功提示
        this.showToast(isEdit ? '学校信息更新成功' : '学校添加成功');
        
        // 重置表单状态
        this.hideForm();
        
        // 重新加载学校列表以显示新添加的学校
        this.resetList();
        this.loadSchoolList(true);
      })
      .catch(err => {
        console.error('提交表单失败:', err);
        this.showToast('操作失败，请稍后重试');
      })
      .finally(() => {
        this.setData({
          isSubmitting: false
        });
      });
  },

  // ==================
  //      图片上传
  // ==================

  /**
   * 上传Logo
   */
  onUploadLogo: function() {
    this.uploadImage('logo');
  },

  /**
   * 上传Banner
   */
  onUploadBanner: function() {
    this.uploadImage('banner');
  },

  /**
   * 上传图片通用方法
   */
  uploadImage: async function(type) {
    try {
      const res = await wx.chooseImage({
        count: 1,
        sizeType: ['compressed'],
        sourceType: ['album', 'camera']
      });
      
      const tempFilePath = res.tempFilePaths[0];
      this.uploadFile(tempFilePath, type);
    } catch (error) {
      console.error('选择图片失败', error);
    }
  },

  /**
   * 上传文件到云存储
   */
  uploadFile: async function(filePath, type) {
    wx.showLoading({ title: '上传中...' });
    const timestamp = new Date().getTime();
    const random = Math.floor(Math.random() * 1000);
    const extension = filePath.match(/\.[^.]+?$/)[0];
    const cloudPath = `school/${timestamp}_${random}${extension}`;
    
    try {
      const res = await wx.cloud.uploadFile({
        cloudPath,
        filePath
      });
      
      const fieldName = type === 'logo' ? 'logo' : 'banner';
      this.setData({
        [`formData.${fieldName}`]: res.fileID,
        [`formErrors.${fieldName}`]: '' // 清除错误
      });
      
      wx.hideLoading();
    } catch (error) {
      console.error('上传文件失败', error);
      wx.hideLoading();
      this.showToast('上传图片失败');
    }
  },

  /**
   * 删除Logo
   */
  onDeleteLogo: function() {
    this.setData({
      'formData.logo': ''
    });
  },

  /**
   * 删除Banner
   */
  onDeleteBanner: function() {
    this.setData({
      'formData.banner': ''
    });
  },

  // ==================
  //      删除学校
  // ==================

  /**
   * 删除学校
   */
  onDeleteSchool: function(e) {
    const index = e.currentTarget.dataset.index;
    const school = this.data.schools[index];
    
    wx.showModal({
      title: '确认删除',
      content: `确定要删除"${school.name}"吗？此操作不可撤销。`,
      confirmColor: '#ff4d4f',
      success: async (res) => {
        if (res.confirm) {
          try {
            await wx.cloud.callFunction({
              name: 'deleteSchool',
              data: {
                schoolId: school._id
              }
            });
            
            this.showToast('删除成功');
            this.resetList();
            this.loadSchoolList(true);
          } catch (error) {
            console.error('删除学校失败', error);
            this.showToast('删除失败');
          }
        }
      }
    });
  },

  // ==================
  //      工具方法
  // ==================

  /**
   * 显示提示消息
   */
  showToast: function(message) {
    this.setData({
      showToast: true,
      toastMessage: message
    });
    
    setTimeout(() => {
      this.setData({
        showToast: false
      });
    }, 2000);
  }
});   
