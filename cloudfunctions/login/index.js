// 云函数入口文件
const cloud = require('wx-server-sdk')

cloud.init({ env: cloud.DYNAMIC_CURRENT_ENV }) // 使用当前云环境

// 处理avatarUrl，确保返回临时可访问的URL
const processAvatarUrl = async (avatarUrl) => {
  // 如果avatarUrl为空或非云存储路径，直接返回
  if (!avatarUrl || !avatarUrl.startsWith('cloud://')) {
    return avatarUrl || '';
  }
  
  try {
    // 获取临时访问URL
    const result = await cloud.getTempFileURL({
      fileList: [avatarUrl]
    });
    
    if (result.fileList && result.fileList.length > 0 && result.fileList[0].tempFileURL) {
      return result.fileList[0].tempFileURL;
    }
  } catch (err) {
    console.error('获取头像临时URL失败:', err);
  }
  
  // 如果获取失败，返回原始URL
  return avatarUrl;
};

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
    
    // 用户登录逻辑
    const { type, phone, password } = event
    
    if (type === 'user') {
      // 查询用户 - 仅使用phone字段查询
      const userResult = await db.collection('users').where({
        phone: phone
      }).get()
      
      if (userResult.data.length === 0) {
        return {
          code: 1,
          message: '用户不存在'
        }
      }
      
      const user = userResult.data[0]
      
      // 验证密码
      if (user.password !== password) {
        return {
          code: 2,
          message: '密码错误'
        }
      }
      
      // 处理createTime格式
      let createTimeStr = "";
      if (user.createTime) {
        if (typeof user.createTime === 'object') {
          if (user.createTime.$date) {
            // 如果是 $date 格式的对象，转为ISO字符串
            createTimeStr = new Date(user.createTime.$date).toISOString();
          } else if (user.createTime instanceof Date) {
            // 如果是Date对象
            createTimeStr = user.createTime.toISOString();
          }
        } else if (typeof user.createTime === 'string') {
          // 已经是字符串的情况
          createTimeStr = user.createTime;
        } else if (typeof user.createTime === 'number') {
          // 如果是时间戳
          createTimeStr = new Date(user.createTime).toISOString();
        }
      } else {
        // 如果不存在，使用当前时间
        createTimeStr = new Date().toISOString();
      }
      
      // 处理头像URL
      const avatarUrl = await processAvatarUrl(user.avatarUrl);
      
      // 登录成功
      return {
        code: 0,
        message: '登录成功',
        data: {
          _id: user._id,
          phone: user.phone,
          nickname: user.nickname,
          avatarUrl: avatarUrl,
          createTime: createTimeStr
        }
      }
    } else {
      return {
        code: -1,
        message: '不支持的登录类型'
      }
    }
  } catch (err) {
    console.error('登录云函数出错：', err)
    return {
      code: -1,
      message: '登录失败，服务器错误',
      error: err
    }
  }
} 