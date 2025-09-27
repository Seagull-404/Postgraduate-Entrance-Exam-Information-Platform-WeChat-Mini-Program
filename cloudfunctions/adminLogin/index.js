// 云函数入口文件
const cloud = require('wx-server-sdk')

cloud.init({
  env: cloud.DYNAMIC_CURRENT_ENV
})

// 管理员登录验证
exports.main = async (event, context) => {
  const { username, password } = event
  
  try {
    // 简单的账号密码验证 (测试用，实际应用中应从数据库获取)
    if (username === 'admin' && password === '123456') {
      // 生成简单的token
      const token = {
        id: 'admin_id',
        username: username,
        role: 'superadmin',
        name: '系统管理员',
        loginTime: new Date().getTime(),
        expire: new Date().getTime() + 24 * 60 * 60 * 1000 // 24小时过期
      }
      
      const adminInfo = {
        _id: 'admin_id',
        username: username,
        role: 'superadmin',
        name: '系统管理员'
      }
      
      return {
        success: true,
        message: '登录成功',
        data: {
          token,
          adminInfo
        }
      }
    } else {
      return {
        success: false,
        message: '用户名或密码错误'
      }
    }
  } catch (error) {
    console.error('管理员登录失败', error)
    return {
      success: false,
      message: '服务器错误，登录失败'
    }
  }
} 