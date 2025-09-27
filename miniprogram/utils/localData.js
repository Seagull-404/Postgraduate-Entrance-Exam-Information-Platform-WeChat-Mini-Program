// utils/localData.js
// 管理员数据
const adminData = {
  username: 'admin',
  password: '123456',
  role: 'admin'
};

// 学校数据
let schoolsData = [
  { id: 's001', name: '北京大学', logo: '/images/schools/pku.png', location: '北京', type: '综合', rank: 1 },
  { id: 's002', name: '清华大学', logo: '/images/schools/thu.png', location: '北京', type: '理工', rank: 2 }
];

// 专业数据
let majorsData = [
  { id: 'm001', name: '计算机科学与技术', category: '工学', schools: ['s001', 's002'] },
  { id: 'm002', name: '软件工程', category: '工学', schools: ['s001'] }
];

// 政策数据
let policiesData = [
  { id: 'p001', title: '2023高考招生政策', date: '2023-06-01', category: '招生', content: '政策内容...' },
  { id: 'p002', title: '专项计划实施方案', date: '2023-05-15', category: '专项', content: '方案内容...' }
];

// 用户数据 - 增加登录所需字段
let usersData = [
  { id: 'u001', username: 'user1', password: '123456', phone: '13800138000', registerTime: '2023-04-01', collections: [] },
  { id: 'u002', username: 'user2', password: '123456', phone: '13900139000', registerTime: '2023-04-15', collections: [] }
];

// 本地备用数据，当云函数调用失败时使用

// 本地数据库
const localDB = {
  // 获取政策数据
  getPolicies: () => {
    return [
      { id: 'p001', title: '2023年全国硕士研究生招生考试公告', date: '2023-09-10', category: '招生', 
        content: '2023年全国硕士研究生招生考试初试定于2022年12月24日至25日，超过3小时的考试科目在12月26日进行。考试分初试和复试两个阶段。初试方式均为笔试。',
        tag: '重要' },
      { id: 'p002', title: '2023年退役大学生士兵专项硕士研究生招生计划', date: '2023-09-15', category: '专项', 
        content: '为贯彻落实中央关于退役大学生士兵专项硕士研究生招生计划的精神，2023年将继续实施"退役大学生士兵"专项硕士研究生招生计划。',
        tag: '专项计划' },
      { id: 'p003', title: '关于做好2023年退役大学生士兵免试攻读硕士研究生工作的通知', date: '2023-09-20', category: '免试', 
        content: '根据教育部有关文件精神，为做好我校2023年接收退役大学生士兵免试攻读硕士研究生工作，现将有关事项通知如下。',
        tag: '免试政策' },
      { id: 'p004', title: '2023年退役士兵考研优惠政策解读', date: '2023-10-01', category: '政策解读', 
        content: '为鼓励更多退役士兵参加研究生考试，国家出台了一系列优惠政策，包括初试加分、专项计划、学费减免等。本文将详细解读这些政策内容及申请条件。',
        tag: '优惠政策' }
    ]
  },
  
  // 获取学校数据
  getSchools: () => {
    return [
      { id: 's001', name: '北京大学', logo: '/images/schools/pku.png', location: '北京', type: '综合', rank: 1 },
      { id: 's002', name: '清华大学', logo: '/images/schools/thu.png', location: '北京', type: '理工', rank: 2 },
      { id: 's003', name: '复旦大学', logo: '/images/schools/fudan.png', location: '上海', type: '综合', rank: 3 },
      { id: 's004', name: '浙江大学', logo: '/images/schools/zju.png', location: '浙江', type: '综合', rank: 4 },
      { id: 's005', name: '上海交通大学', logo: '/images/schools/sjtu.png', location: '上海', type: '理工', rank: 5 }
    ]
  },
  
  // 获取专业数据
  getMajors: () => {
    return [
      { id: 'm001', name: '计算机科学与技术', category: '工学' },
      { id: 'm002', name: '软件工程', category: '工学' },
      { id: 'm003', name: '人工智能', category: '工学' },
      { id: 'm004', name: '电子信息工程', category: '工学' },
      { id: 'm005', name: '通信工程', category: '工学' }
    ]
  },
  
  // 获取经验分享数据
  getExperiences: () => {
    return [
      { id: 'e001', title: '从军营到大学校园 - 我的考研之路', author: '王军', avatar: '/images/avatar/user1.png',
        content: '我是一名服役5年的退役士兵，2022年考入北京大学计算机系。回顾我的考研之路，有几点经验与大家分享...',
        createTime: '2023-03-15', likes: 45, school: '北京大学', major: '计算机科学与技术' },
      { id: 'e002', title: '退役士兵如何高效备考?', author: '李强', avatar: '/images/avatar/user2.png',
        content: '作为一名退役士兵，我深知时间对我们来说多么宝贵。如何在有限的时间内高效备考？我有以下建议...',
        createTime: '2023-04-10', likes: 38, school: '清华大学', major: '软件工程' }
    ]
  },
  
  // 管理员登录验证
  adminLogin: (username, password) => {
    if (username === adminData.username && password === adminData.password) {
      return { success: true, admin: { ...adminData, id: 'admin1' } };
    }
    return { success: false, errMsg: '用户名或密码错误' };
  },
  
  // 获取统计数据
  getStats: () => {
    return {
      schoolCount: schoolsData.length,
      majorCount: majorsData.length,
      policyCount: policiesData.length,
      userCount: usersData.length
    };
  },
  
  // 学校管理
  addSchool: (school) => {
    const newSchool = { ...school, id: 's' + Date.now() };
    schoolsData.push(newSchool);
    wx.setStorageSync('localSchools', schoolsData);
    return { success: true, school: newSchool };
  },
  updateSchool: (id, data) => {
    const index = schoolsData.findIndex(s => s.id === id);
    if (index >= 0) {
      schoolsData[index] = { ...schoolsData[index], ...data };
      wx.setStorageSync('localSchools', schoolsData);
      return { success: true };
    }
    return { success: false, errMsg: '学校不存在' };
  },
  deleteSchool: (id) => {
    schoolsData = schoolsData.filter(s => s.id !== id);
    wx.setStorageSync('localSchools', schoolsData);
    return { success: true };
  },
  
  // 专业管理
  addMajor: (major) => {
    const newMajor = { ...major, id: 'm' + Date.now() };
    majorsData.push(newMajor);
    wx.setStorageSync('localMajors', majorsData);
    return { success: true, major: newMajor };
  },
  updateMajor: (id, data) => {
    const index = majorsData.findIndex(m => m.id === id);
    if (index >= 0) {
      majorsData[index] = { ...majorsData[index], ...data };
      wx.setStorageSync('localMajors', majorsData);
      return { success: true };
    }
    return { success: false, errMsg: '专业不存在' };
  },
  deleteMajor: (id) => {
    majorsData = majorsData.filter(m => m.id !== id);
    wx.setStorageSync('localMajors', majorsData);
    return { success: true };
  },
  
  // 政策管理
  addPolicy: (policy) => {
    const newPolicy = { ...policy, id: 'p' + Date.now() };
    policiesData.push(newPolicy);
    wx.setStorageSync('localPolicies', policiesData);
    return { success: true, policy: newPolicy };
  },
  updatePolicy: (id, data) => {
    const index = policiesData.findIndex(p => p.id === id);
    if (index >= 0) {
      policiesData[index] = { ...policiesData[index], ...data };
      wx.setStorageSync('localPolicies', policiesData);
      return { success: true };
    }
    return { success: false, errMsg: '政策不存在' };
  },
  deletePolicy: (id) => {
    policiesData = policiesData.filter(p => p.id !== id);
    wx.setStorageSync('localPolicies', policiesData);
    return { success: true };
  },
  
  // 用户登录验证
  userLogin: (username, password) => {
    const user = usersData.find(u => 
      (u.username === username || u.phone === username) && u.password === password
    );
    
    if (user) {
      return { 
        success: true, 
        user: {
          id: user.id,
          username: user.username,
          phone: user.phone
        } 
      };
    }
    return { success: false, errMsg: '用户名或密码错误' };
  },
  
  // 用户注册
  userRegister: (userData) => {
    // 检查用户名是否已存在
    if (usersData.some(u => u.username === userData.username)) {
      return { success: false, errMsg: '用户名已存在' };
    }
    
    // 检查手机号是否已存在
    if (usersData.some(u => u.phone === userData.phone)) {
      return { success: false, errMsg: '手机号已被注册' };
    }
    
    const newUser = {
      id: 'u' + Date.now(),
      username: userData.username,
      password: userData.password,
      phone: userData.phone,
      registerTime: new Date().toISOString().split('T')[0],
      collections: []
    };
    
    usersData.push(newUser);
    wx.setStorageSync('localUsers', usersData);
    
    return { 
      success: true, 
      user: {
        id: newUser.id,
        username: newUser.username,
        phone: newUser.phone
      }
    };
  },
  
  // 添加收藏
  addCollection: (userId, itemType, itemId) => {
    const userIndex = usersData.findIndex(u => u.id === userId);
    if (userIndex === -1) return { success: false, errMsg: '用户不存在' };
    
    const collection = { type: itemType, id: itemId, time: new Date().toISOString() };
    
    // 避免重复收藏
    if (!usersData[userIndex].collections) {
      usersData[userIndex].collections = [];
    }
    
    if (!usersData[userIndex].collections.some(c => c.type === itemType && c.id === itemId)) {
      usersData[userIndex].collections.push(collection);
      wx.setStorageSync('localUsers', usersData);
    }
    
    return { success: true };
  },
  
  // 获取用户收藏
  getUserCollections: (userId) => {
    const user = usersData.find(u => u.id === userId);
    if (!user) return { success: false, errMsg: '用户不存在' };
    
    return { 
      success: true, 
      collections: user.collections || [] 
    };
  },
  
  // 用户管理
  getUsers: () => [...usersData],
  updateUser: (id, data) => {
    const index = usersData.findIndex(u => u.id === id);
    if (index >= 0) {
      usersData[index] = { ...usersData[index], ...data };
      wx.setStorageSync('localUsers', usersData);
      return { success: true };
    }
    return { success: false, errMsg: '用户不存在' };
  },
  deleteUser: (id) => {
    usersData = usersData.filter(u => u.id !== id);
    wx.setStorageSync('localUsers', usersData);
    return { success: true };
  }
};

// 初始化本地存储
const initLocalData = () => {
  // 从本地存储加载数据，如果存在
  const localSchools = wx.getStorageSync('localSchools');
  if (localSchools) schoolsData = localSchools;
  
  const localMajors = wx.getStorageSync('localMajors');
  if (localMajors) majorsData = localMajors;
  
  const localPolicies = wx.getStorageSync('localPolicies');
  if (localPolicies) policiesData = localPolicies;
  
  const localUsers = wx.getStorageSync('localUsers');
  if (localUsers) usersData = localUsers;
};

export { localDB, initLocalData }; 