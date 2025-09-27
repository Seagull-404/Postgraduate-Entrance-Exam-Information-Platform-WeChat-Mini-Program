// 云函数入口文件
const cloud = require('wx-server-sdk')

cloud.init({
  env: cloud.DYNAMIC_CURRENT_ENV
})

// 云函数入口函数
exports.main = async (event, context) => {
  try {
    console.log('开始批量导入数据...');
    
    // 1. 添加学校数据
    const addSchoolResult = await cloud.callFunction({
      name: 'addSchoolData',
      data: {
        clearExisting: event.clearExisting || false
      }
    });
    
    console.log('学校数据导入结果:', addSchoolResult.result);
    
    // 给数据库一些处理时间
    await new Promise(resolve => setTimeout(resolve, 2000));
    
    // 2. 添加分数线数据
    const addScoreResult = await cloud.callFunction({
      name: 'addScoreData',
      data: {
        clearExisting: event.clearExisting || false,
        updateSchoolIds: true
      }
    });
    
    console.log('分数线数据导入结果:', addScoreResult.result);
    
    return {
      success: true,
      message: '批量导入数据成功',
      details: {
        schools: addSchoolResult.result,
        scores: addScoreResult.result
      }
    };
  } catch (error) {
    console.error('批量导入数据失败:', error);
    return {
      success: false,
      error: error
    };
  }
} 