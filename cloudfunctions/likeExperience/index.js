// 云函数入口文件
const cloud = require('wx-server-sdk')

cloud.init({
  env: cloud.DYNAMIC_CURRENT_ENV
})

const db = cloud.database()
const _ = db.command

// 云函数入口函数
exports.main = async (event, context) => {
  const wxContext = cloud.getWXContext()
  const { id } = event
  
  if (!id) {
    return {
      success: false,
      message: '缺少经验ID'
    }
  }
  
  try {
    // 更新点赞数
    await db.collection('experiences')
      .doc(id)
      .update({
        data: {
          likes: _.inc(1)
        }
      })
    
    // 记录用户点赞历史
    await db.collection('likes').add({
      data: {
        experienceId: id,
        openid: wxContext.OPENID,
        createTime: db.serverDate()
      }
    })
    
    return {
      success: true,
      message: '点赞成功'
    }
  } catch (error) {
    console.error(error)
    return {
      success: false,
      error
    }
  }
} 