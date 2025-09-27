// 云函数入口文件
const cloud = require('wx-server-sdk')

cloud.init({ env: cloud.DYNAMIC_CURRENT_ENV }) // 使用当前云环境

// 云函数入口函数
exports.main = async (event, context) => {
  const wxContext = cloud.getWXContext()
  const db = cloud.database()
  
  // 要创建的集合列表，如果未传入则使用默认列表
  const collections = event.collections || ['users', 'schools', 'majors', 'policies', 'experiences']
  
  const results = {}
  
  // 逐个创建集合
  for (const collectionName of collections) {
    try {
      // 尝试创建集合
      await db.createCollection(collectionName)
      results[collectionName] = { success: true, message: `集合 ${collectionName} 创建成功` }
      console.log(`集合 ${collectionName} 创建成功`)
    } catch (err) {
      // 如果集合已存在，不视为错误
      if (err.errCode === -501001) {
        results[collectionName] = { success: true, message: `集合 ${collectionName} 已存在` }
        console.log(`集合 ${collectionName} 已存在`)
      } else {
        results[collectionName] = { success: false, error: err }
        console.error(`创建集合 ${collectionName} 失败:`, err)
      }
    }
  }
  
  return {
    success: true,
    results,
    event,
    openid: wxContext.OPENID,
    appid: wxContext.APPID,
    unionid: wxContext.UNIONID,
  }
} 