// 云函数入口文件
const cloud = require('wx-server-sdk')

cloud.init({
  env: cloud.DYNAMIC_CURRENT_ENV
})

const db = cloud.database()

// 云函数入口函数
exports.main = async (event, context) => {
  try {
    if (!event._id) {
      return {
        success: false,
        message: '缺少学校ID'
      }
    }

    const schoolData = {
      // 基本信息
      name: event.name || '',
      type: event.type || '',
      location: event.location || '',
      ranking: event.ranking || 0,
      planCount: event.planCount || 0,
      logo: event.logo || '',
      banner: event.banner || '',
      
      // 学校详细信息
      founded: event.founded || '',
      affiliation: event.affiliation || '',
      features: event.features || '',
      introduction: event.introduction || '',
      soldierPolicy: event.soldierPolicy || '',
      
      // 地理位置
      address: event.address || '',
      latitude: event.latitude || '',
      longitude: event.longitude || '',
      transportation: event.transportation || '',
      
      // 联系方式
      website: event.website || '',
      phone: event.phone || '',
      email: event.email || '',
      
      // 其他信息
      tags: event.tags || [],
      majors: event.majors || [],
      enrollmentData: event.enrollmentData || [],
      
      // 时间戳
      updateTime: db.serverDate()
    }
    
    const result = await db.collection('schools').doc(event._id).update({
      data: schoolData
    })

    return {
      success: result.stats.updated > 0,
      updatedCount: result.stats.updated,
      message: result.stats.updated > 0 ? '更新成功' : '未发生变化'
    }
  } catch (e) {
    console.error('更新学校失败:', e)
    return {
      success: false,
      message: e.message || '更新失败'
    }
  }
} 