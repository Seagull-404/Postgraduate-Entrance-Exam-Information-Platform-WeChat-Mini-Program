// 云函数入口文件
const cloud = require('wx-server-sdk')

cloud.init({ env: cloud.DYNAMIC_CURRENT_ENV })
const db = cloud.database()
const usersCollection = db.collection('users')

// 云函数入口函数
exports.main = async (event, context) => {
  const wxContext = cloud.getWXContext()
  
  // 获取要更新的用户ID和数据
  const { userId, data } = event
  
  if (!userId) {
    return {
      success: false,
      message: '用户ID不能为空'
    }
  }
  
  if (!data || Object.keys(data).length === 0) {
    return {
      success: false,
      message: '更新数据不能为空'
    }
  }
  
  try {
    // 更新用户信息
    const result = await usersCollection.doc(userId).update({
      data: data
    })
    
    if (result.stats.updated === 1) {
      return {
        success: true,
        message: '更新用户成功'
      }
    } else {
      return {
        success: false,
        message: '用户不存在或数据未变更'
      }
    }
  } catch (error) {
    console.error('更新用户失败：', error)
    return {
      success: false,
      error,
      message: '更新用户失败'
    }
  }
} 