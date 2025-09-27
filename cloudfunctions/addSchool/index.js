// 云函数入口文件
const cloud = require('wx-server-sdk')

cloud.init({
  env: cloud.DYNAMIC_CURRENT_ENV
})

const db = cloud.database()

// 云函数入口函数
exports.main = async (event, context) => {
  try {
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
      createTime: db.serverDate(),
      updateTime: db.serverDate()
    }
    
    const result = await db.collection('schools').add({
      data: schoolData
    })

    return {
      success: true,
      _id: result._id,
      message: '添加成功'
    }
  } catch (e) {
    console.error('添加学校失败:', e)
    return {
      success: false,
      message: e.message || '添加失败'
    }
  }
} 