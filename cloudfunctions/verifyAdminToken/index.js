// 云函数入口文件
const cloud = require('wx-server-sdk')

cloud.init({
  env: cloud.DYNAMIC_CURRENT_ENV
})

const db = cloud.database()

// 云函数入口函数
exports.main = async (event, context) => {
  const { token } = event

  // 参数验证
  if (!token || !token.id) {
    return {
      success: false,
      message: '参数错误'
    }
  }

  try {
    // 管理员令牌验证
    const adminResult = await db.collection('admins')
      .doc(token.id)
      .get()

    if (!adminResult || !adminResult.data) {
      return {
        success: false,
        message: '管理员不存在'
      }
    }

    // 检查管理员状态
    const adminData = adminResult.data
    if (adminData.status === 'disabled') {
      return {
        success: false,
        message: '管理员账号已被禁用'
      }
    }

    // 不返回敏感字段
    delete adminData.password
    delete adminData.salt

    return {
      success: true,
      message: '验证成功',
      data: {
        adminInfo: adminData
      }
    }
  } catch (err) {
    console.error('验证管理员令牌失败', err)
    return {
      success: false,
      message: '验证管理员令牌失败',
      error: err
    }
  }
} 