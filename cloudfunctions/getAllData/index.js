// 云函数入口文件
const cloud = require('wx-server-sdk')

cloud.init({
  env: cloud.DYNAMIC_CURRENT_ENV
})

const db = cloud.database()
const MAX_LIMIT = 100

// 云函数入口函数
exports.main = async (event, context) => {
  const { collection, where = {} } = event
  
  // 获取集合总数
  const countResult = await db.collection(collection).where(where).count()
  const total = countResult.total
  
  // 计算需要获取几次
  const batchTimes = Math.ceil(total / MAX_LIMIT)
  
  // 承载所有读操作的 promise 数组
  const tasks = []
  
  for (let i = 0; i < batchTimes; i++) {
    const promise = db.collection(collection)
      .where(where)
      .skip(i * MAX_LIMIT)
      .limit(MAX_LIMIT)
      .get()
    
    tasks.push(promise)
  }
  
  // 等待所有
  const results = await Promise.all(tasks)
  
  // 合并数据
  let data = []
  results.forEach(result => {
    data = data.concat(result.data)
  })
  
  return {
    data,
    total
  }
} 