// 云函数入口文件
const cloud = require('wx-server-sdk')

cloud.init({ env: cloud.DYNAMIC_CURRENT_ENV }) // 使用当前云环境

const db = cloud.database()

// 云函数入口函数
exports.main = async (event, context) => {
  const wxContext = cloud.getWXContext()
  
  try {
    const { id } = event
    
    if (!id) {
      return {
        code: 1,
        message: '缺少政策ID参数'
      }
    }
    
    // 查询政策详情
    const policy = await db.collection('policies').doc(id).get()
    
    if (!policy.data) {
      return {
        code: 1,
        message: '政策不存在'
      }
    }
    
    // 增加浏览次数
    await db.collection('policies').doc(id).update({
      data: {
        viewCount: db.command.inc(1)
      }
    })
    
    return {
      code: 0,
      message: '获取政策详情成功',
      data: policy.data
    }
  } catch (err) {
    console.error('获取政策详情失败：', err)
    return {
      code: 1,
      message: '获取政策详情失败',
      error: err
    }
  }
} 