// 云函数入口文件
const cloud = require('wx-server-sdk')

cloud.init({
  env: cloud.DYNAMIC_CURRENT_ENV
})

const db = cloud.database()

// 云函数入口函数
exports.main = async (event, context) => {
  const { id } = event
  
  try {
    if (!id) {
      return {
        success: false,
        message: '缺少学校ID参数'
      }
    }
    
    const result = await db.collection('schools').doc(id).remove()
    
    return {
      success: true,
      message: '删除成功',
      result
    }
  } catch (error) {
    console.error('删除学校失败', error)
    return {
      success: false,
      message: '删除学校失败',
      error
    }
  }
} 