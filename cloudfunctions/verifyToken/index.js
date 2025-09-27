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
    const { type, token } = event
    
    if (!token || !token.id) {
      return {
        code: 401,
        message: '令牌无效'
      }
    }
    
    // 检查令牌是否过期
    if (token.expire && token.expire < Date.now()) {
      return {
        code: 401,
        message: '令牌已过期'
      }
    }
    
    if (type === 'user') {
      // 查询用户
      const userResult = await db.collection('users').doc(token.id).get()
      
      if (!userResult.data) {
        return {
          code: 404,
          message: '用户不存在'
        }
      }
      
      // 处理createTime格式
      let createTimeStr = "";
      if (userResult.data.createTime) {
        if (typeof userResult.data.createTime === 'object') {
          if (userResult.data.createTime.$date) {
            // 如果是 $date 格式的对象，转为ISO字符串
            createTimeStr = new Date(userResult.data.createTime.$date).toISOString();
          } else if (userResult.data.createTime instanceof Date) {
            // 如果是Date对象
            createTimeStr = userResult.data.createTime.toISOString();
          }
        } else if (typeof userResult.data.createTime === 'string') {
          // 已经是字符串的情况
          createTimeStr = userResult.data.createTime;
        } else if (typeof userResult.data.createTime === 'number') {
          // 如果是时间戳
          createTimeStr = new Date(userResult.data.createTime).toISOString();
        }
      } else {
        // 如果不存在，使用当前时间
        createTimeStr = new Date().toISOString();
      }
      
      // 处理头像URL
      const avatarUrl = await processAvatarUrl(userResult.data.avatarUrl);
      
      // 令牌有效
      return {
        code: 0,
        message: '令牌有效',
        data: {
          _id: userResult.data._id,
          phone: userResult.data.phone,
          nickname: userResult.data.nickname,
          avatarUrl: avatarUrl,
          openid: userResult.data.openid,
          createTime: createTimeStr
        }
      }
    } else {
      return {
        code: 400,
        message: '不支持的令牌类型'
      }
    }
  } catch (err) {
    console.error('令牌验证云函数出错：', err)
    return {
      code: 500,
      message: '令牌验证失败，服务器错误',
      error: err
    }
  }
} 