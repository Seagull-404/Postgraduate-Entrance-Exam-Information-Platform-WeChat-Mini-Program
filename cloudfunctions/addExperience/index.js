// 云函数入口文件
const cloud = require('wx-server-sdk')

cloud.init({
  env: cloud.DYNAMIC_CURRENT_ENV
})

const db = cloud.database()

// 云函数入口函数
exports.main = async (event, context) => {
  const wxContext = cloud.getWXContext()
  
  // 检查参数
  const { title, content, school, major, author, avatar } = event
  
  if (!title || !content || !school || !major) {
    return {
      success: false,
      message: '参数不完整'
    }
  }
  
  try {
    // 获取用户信息，如果前端未提供
    let authorName = author;
    let authorAvatar = avatar;
    
    // 如果没有提供作者信息且有openid，尝试从用户表获取
    if ((!authorName || !authorAvatar) && wxContext.OPENID) {
      try {
        const userResult = await db.collection('users').where({
          openid: wxContext.OPENID
        }).get();
        
        if (userResult.data && userResult.data.length > 0) {
          authorName = authorName || userResult.data[0].nickName;
          authorAvatar = authorAvatar || userResult.data[0].avatarUrl;
        }
      } catch (userError) {
        console.error('获取用户信息失败:', userError);
      }
    }
    
    // 添加经验
    const result = await db.collection('experiences').add({
      data: {
        title,
        content,
        school,
        major,
        author: authorName || '用户' + wxContext.OPENID.substr(-4),
        avatar: authorAvatar || '/images/avatar/default.png',
        openid: wxContext.OPENID,
        createTime: db.serverDate(),
        likes: 0
      }
    })
    
    return {
      success: true,
      id: result._id,
      message: '发布成功'
    }
  } catch (error) {
    console.error(error)
    return {
      success: false,
      error
    }
  }
} 