// 云函数入口文件
const cloud = require('wx-server-sdk')

cloud.init({ env: cloud.DYNAMIC_CURRENT_ENV })
const db = cloud.database()
const MAX_LIMIT = 100

// 云函数入口函数
exports.main = async (event, context) => {
  const wxContext = cloud.getWXContext()
  
  // 获取管理员权限验证
  const { OPENID } = wxContext
  
  // 分页参数
  const { skip = 0, limit = 20 } = event
  
  try {
    // 获取用户列表，按创建时间倒序排列
    const { data } = await db.collection('users')
      .orderBy('createTime', 'desc')
      .skip(skip)
      .limit(Math.min(limit, MAX_LIMIT))
      .get()
    
    return {
      success: true,
      data,
      openid: OPENID
    }
  } catch (error) {
    console.error('获取用户列表失败：', error)
    return {
      success: false,
      error,
      message: '获取用户列表失败'
    }
  }
} 