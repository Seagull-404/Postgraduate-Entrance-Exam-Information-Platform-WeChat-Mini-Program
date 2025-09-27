// 云函数入口文件
const cloud = require('wx-server-sdk')

cloud.init({
  env: cloud.DYNAMIC_CURRENT_ENV
})

const db = cloud.database()
const MAX_LIMIT = 100

// 云函数入口函数
exports.main = async (event, context) => {
  const { collection, ids } = event
  
  try {
    // 确保输入有效
    if (!collection || !ids || !Array.isArray(ids) || ids.length === 0) {
      return {
        success: false,
        error: '无效的参数'
      }
    }
    
    // 由于云函数有执行时间限制，这里采用并行删除的方式
    const deletePromises = ids.map(id => {
      return db.collection(collection).doc(id).remove()
    })
    
    // 等待所有删除操作完成
    const deleteResults = await Promise.all(deletePromises)
    
    return {
      success: true,
      results: deleteResults
    }
  } catch (error) {
    console.error('批量删除失败', error)
    return {
      success: false,
      error
    }
  }
} 