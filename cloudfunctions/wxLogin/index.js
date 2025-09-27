// 云函数入口文件
const cloud = require('wx-server-sdk')

cloud.init({ env: cloud.DYNAMIC_CURRENT_ENV }) // 使用当前云环境

// 云函数入口函数
exports.main = async (event, context) => {
  const wxContext = cloud.getWXContext()
  const db = cloud.database()
  
  try {
    // 确保users集合存在
    try {
      await db.createCollection('users')
      console.log('创建users集合成功')
    } catch (err) {
      // 如果已存在，则忽略错误
      if (err.errCode !== -501001) {
        console.error('创建users集合失败：', err)
      } else {
        console.log('users集合已存在')
      }
    }
    
    // 用户微信登录逻辑
    const openid = wxContext.OPENID
    const userInfo = event.userInfo || {}
    
    // 查询用户是否已存在
    const userResult = await db.collection('users').where({
      openid: openid
    }).get()
    
    if (userResult.data.length === 0) {
      // 用户不存在，返回提示需要注册
      return {
        code: 1,
        message: '用户不存在，请注册',
        openid: openid
      }
    }
    
    // 用户存在，更新登录时间并返回信息
    const user = userResult.data[0]
    await db.collection('users').doc(user._id).update({
      data: {
        lastLoginTime: db.serverDate()
      }
    })
    
    // 登录成功
    return {
      code: 0,
      message: '登录成功',
      data: {
        _id: user._id,
        openid: user.openid,
        phone: user.phone || user.username,
        nickname: user.nickname || userInfo.nickName,
        avatarUrl: user.avatarUrl || userInfo.avatarUrl,
        createTime: typeof user.createTime === 'object' && user.createTime.$date ? 
                   new Date(user.createTime.$date).toISOString() : 
                   (typeof user.createTime === 'string' ? user.createTime : new Date().toISOString())
      }
    }
  } catch (err) {
    console.error('微信登录云函数出错：', err)
    return {
      code: -1,
      message: '登录失败，服务器错误',
      error: err
    }
  }
} 