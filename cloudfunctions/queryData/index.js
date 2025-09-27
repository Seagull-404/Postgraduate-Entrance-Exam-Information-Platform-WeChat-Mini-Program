// 云函数入口文件
const cloud = require('wx-server-sdk')

cloud.init({
  env: cloud.DYNAMIC_CURRENT_ENV
})

const db = cloud.database()
const _ = db.command

// 云函数入口函数
exports.main = async (event, context) => {
  const { collection, where = {}, orderBy = null, page = 1, pageSize = 20 } = event
  
  try {
    // 构建查询
    let query = db.collection(collection).where(where)
    
    // 添加排序
    if (orderBy) {
      for (const field in orderBy) {
        if (orderBy[field] === 'desc') {
          query = query.orderBy(field, 'desc')
        } else {
          query = query.orderBy(field, 'asc')
        }
      }
    }
    
    // 获取总数
    const countResult = await db.collection(collection).where(where).count()
    const total = countResult.total
    
    // 查询数据
    const data = await query
      .skip((page - 1) * pageSize)
      .limit(pageSize)
      .get()
    
    return {
      success: true,
      data: data.data,
      total,
      page,
      pageSize
    }
  } catch (error) {
    console.error(error)
    return {
      success: false,
      error
    }
  }
} 