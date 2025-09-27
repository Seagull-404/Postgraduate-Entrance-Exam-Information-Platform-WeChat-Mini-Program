// 云函数入口文件
const cloud = require('wx-server-sdk')

cloud.init({ env: cloud.DYNAMIC_CURRENT_ENV })
const db = cloud.database()
const usersCollection = db.collection('users')

// 云函数入口函数
exports.main = async (event, context) => {
  const wxContext = cloud.getWXContext()
  
  // 获取需要删除的用户ID
  const { userId } = event
  
  if (!userId) {
    return {
      success: false,
      message: '用户ID不能为空'
    }
  }
  
  try {
    // 删除用户
    const result = await usersCollection.doc(userId).remove()
    
    if (result.stats.removed === 1) {
      return {
        success: true,
        message: '删除用户成功'
      }
    } else {
      return {
        success: false,
        message: '用户不存在或已被删除'
      }
    }
  } catch (error) {
    console.error('删除用户失败：', error)
    return {
      success: false,
      error,
      message: '删除用户失败'
    }
  }
} 