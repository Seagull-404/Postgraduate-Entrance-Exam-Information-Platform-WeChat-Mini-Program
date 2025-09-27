// utils/dbUtil.js
// 云数据库操作工具

const app = getApp()
const db = (() => {
  // 确保云已初始化
  if (!wx.cloud) {
    console.error('请使用 2.2.3 或以上的基础库以使用云能力')
    return null
  }
  
  // 如果应用尚未初始化云环境，则进行初始化
  if (!app.globalData.cloudInit) {
    try {
      wx.cloud.init({
        env: 'cloud1-8gqs074oe0b9c231',
        traceUser: true
      })
      app.globalData.cloudInit = true
      console.log('dbUtil 中初始化云环境成功')
    } catch (e) {
      console.error('dbUtil 中初始化云环境失败:', e)
    }
  }
  
  return wx.cloud.database()
})()

// 集合名称常量
const collections = {
  USERS: 'users',
  SCHOOLS: 'schools',
  MAJORS: 'majors',
  POLICIES: 'policies',
  SCORES: 'scores',
  EXPERIENCES: 'experiences'
}

// 通用数据库操作方法
const dbUtil = {
  // 添加一条记录
  add: (collection, data) => {
    return db.collection(collection).add({
      data: {
        ...data,
        createTime: db.serverDate()
      }
    })
  },

  // 删除一条记录
  remove: (collection, id) => {
    return db.collection(collection).doc(id).remove()
  },

  // 更新一条记录
  update: (collection, id, data) => {
    return db.collection(collection).doc(id).update({
      data: {
        ...data,
        updateTime: db.serverDate()
      }
    })
  },

  // 根据ID获取一条记录
  getById: (collection, id) => {
    return db.collection(collection).doc(id).get()
  },

  // 获取集合中的所有记录（小程序端最多获取20条）
  getAll: (collection) => {
    return db.collection(collection).get()
  },

  // 分页获取记录
  getPage: (collection, page = 1, pageSize = 10) => {
    return db.collection(collection)
      .skip((page - 1) * pageSize)
      .limit(pageSize)
      .get()
  },

  // 根据条件查询记录
  query: (collection, where = {}, page = 1, pageSize = 10) => {
    return db.collection(collection)
      .where(where)
      .skip((page - 1) * pageSize)
      .limit(pageSize)
      .get()
  },
  
  // 计数
  count: (collection, where = {}) => {
    return db.collection(collection).where(where).count()
  },

  // 获取所有记录（通过云函数，突破20条限制）
  getAllViaCloud: (collection, where = {}) => {
    return wx.cloud.callFunction({
      name: 'getAllData',
      data: {
        collection,
        where
      }
    })
  },
  
  // 复杂查询（通过云函数）
  queryViaCloud: (collection, where = {}, orderBy = null, page = 1, pageSize = 20) => {
    return wx.cloud.callFunction({
      name: 'queryData',
      data: {
        collection,
        where,
        orderBy,
        page,
        pageSize
      }
    })
  },

  // 用户相关方法
  user: {
    // 用户注册
    register: (userData) => {
      return wx.cloud.callFunction({
        name: 'register',
        data: userData
      })
    },
    
    // 用户登录
    login: (username, password) => {
      return wx.cloud.callFunction({
        name: 'login',
        data: { username, password }
      })
    },
    
    // 添加收藏
    addCollection: (userId, itemType, itemId) => {
      return wx.cloud.callFunction({
        name: 'addCollection',
        data: { userId, itemType, itemId }
      })
    },
    
    // 取消收藏
    removeCollection: (userId, itemType, itemId) => {
      return wx.cloud.callFunction({
        name: 'removeCollection',
        data: { userId, itemType, itemId }
      })
    },
    
    // 获取用户收藏
    getCollections: (userId) => {
      return wx.cloud.callFunction({
        name: 'getUserCollections',
        data: { userId }
      })
    }
  },
  
  // 学校相关方法
  school: {
    // 获取所有学校
    getAll: () => {
      return wx.cloud.callFunction({
        name: 'getAllData',
        data: { collection: collections.SCHOOLS }
      })
    },
    
    // 根据条件筛选学校
    filter: (conditions) => {
      return wx.cloud.callFunction({
        name: 'queryData',
        data: { 
          collection: collections.SCHOOLS,
          where: conditions
        }
      })
    }
  },
  
  // 专业相关方法
  major: {
    // 获取所有专业
    getAll: () => {
      return wx.cloud.callFunction({
        name: 'getAllData',
        data: { collection: collections.MAJORS }
      })
    },
    
    // 根据条件筛选专业
    filter: (conditions) => {
      return wx.cloud.callFunction({
        name: 'queryData',
        data: { 
          collection: collections.MAJORS,
          where: conditions
        }
      })
    }
  },
  
  // 政策相关方法
  policy: {
    // 获取所有政策
    getAll: () => {
      return wx.cloud.callFunction({
        name: 'getAllData',
        data: { collection: collections.POLICIES }
      })
    },
    
    // 根据条件筛选政策
    filter: (conditions) => {
      return wx.cloud.callFunction({
        name: 'queryData',
        data: { 
          collection: collections.POLICIES,
          where: conditions,
          orderBy: { date: 'desc' }
        }
      })
    }
  },
  
  // 分数相关方法
  score: {
    // 获取所有分数
    getAll: () => {
      return wx.cloud.callFunction({
        name: 'getAllData',
        data: { collection: collections.SCORES }
      })
    },
    
    // 按学校和专业查询分数线
    getBySchoolAndMajor: (school, major) => {
      return wx.cloud.callFunction({
        name: 'queryData',
        data: { 
          collection: collections.SCORES,
          where: { school, major },
          orderBy: { year: 'desc' }
        }
      })
    }
  },
  
  // 经验分享相关方法
  experience: {
    // 获取所有经验分享
    getAll: () => {
      return wx.cloud.callFunction({
        name: 'getAllData',
        data: { collection: collections.EXPERIENCES }
      })
    },
    
    // 获取热门经验分享
    getHot: (limit = 5) => {
      return wx.cloud.callFunction({
        name: 'queryData',
        data: { 
          collection: collections.EXPERIENCES,
          orderBy: { likes: 'desc' },
          page: 1,
          pageSize: limit
        }
      })
    },
    
    // 添加经验分享
    add: (data) => {
      return wx.cloud.callFunction({
        name: 'addExperience',
        data
      })
    },
    
    // 点赞
    like: (id) => {
      return wx.cloud.callFunction({
        name: 'likeExperience',
        data: { id }
      })
    }
  }
}

module.exports = {
  db,
  collections,
  dbUtil
} 