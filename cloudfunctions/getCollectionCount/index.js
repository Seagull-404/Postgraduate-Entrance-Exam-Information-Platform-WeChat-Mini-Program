// 云函数入口文件
const cloud = require('wx-server-sdk')

cloud.init({ env: cloud.DYNAMIC_CURRENT_ENV })
const db = cloud.database()
const $ = db.command.aggregate

// 云函数入口函数
exports.main = async (event, context) => {
  const wxContext = cloud.getWXContext()
  
  // 获取请求中指定的集合名称
  const { collection } = event
  
  if (!collection) {
    return {
      success: false,
      message: '集合名称不能为空'
    }
  }
  
  try {
    // 使用聚合计算集合中的文档总数
    const countResult = await db.collection(collection)
      .count()
    
    return {
      success: true,
      total: countResult.total,
      collection
    }
  } catch (error) {
    console.error(`获取集合 ${collection} 数量失败:`, error)
    return {
      success: false,
      error,
      message: `获取集合 ${collection} 数量失败`
    }
  }
} 