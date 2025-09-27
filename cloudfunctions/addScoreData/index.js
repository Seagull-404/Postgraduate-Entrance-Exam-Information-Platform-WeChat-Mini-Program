// 云函数入口文件
const cloud = require('wx-server-sdk')

cloud.init({
  env: cloud.DYNAMIC_CURRENT_ENV
})

const db = cloud.database()

// 示例分数线数据，对应上面添加的学校
const scoresData = [
  // 清华大学
  {
    schoolId: '', // 部署前需替换为实际schoolId
    schoolName: '清华大学',
    year: '2023',
    majorName: '计算机科学与技术',
    category: '理工类',
    lowestScore: 385,
    averageScore: 396,
    enrollmentPlan: 5
  },
  {
    schoolId: '', // 部署前需替换为实际schoolId
    schoolName: '清华大学',
    year: '2023',
    majorName: '电子信息工程',
    category: '理工类',
    lowestScore: 380,
    averageScore: 391,
    enrollmentPlan: 4
  },
  {
    schoolId: '', // 部署前需替换为实际schoolId
    schoolName: '清华大学',
    year: '2022',
    majorName: '计算机科学与技术',
    category: '理工类',
    lowestScore: 383,
    averageScore: 394,
    enrollmentPlan: 5
  },
  
  // 北京大学
  {
    schoolId: '', // 部署前需替换为实际schoolId
    schoolName: '北京大学',
    year: '2023',
    majorName: '法学',
    category: '文史类',
    lowestScore: 375,
    averageScore: 388,
    enrollmentPlan: 4
  },
  {
    schoolId: '', // 部署前需替换为实际schoolId
    schoolName: '北京大学',
    year: '2023',
    majorName: '物理学',
    category: '理工类',
    lowestScore: 378,
    averageScore: 390,
    enrollmentPlan: 3
  },
  {
    schoolId: '', // 部署前需替换为实际schoolId
    schoolName: '北京大学',
    year: '2022',
    majorName: '法学',
    category: '文史类',
    lowestScore: 370,
    averageScore: 385,
    enrollmentPlan: 4
  },
  
  // 复旦大学
  {
    schoolId: '', // 部署前需替换为实际schoolId
    schoolName: '复旦大学',
    year: '2023',
    majorName: '临床医学',
    category: '医学类',
    lowestScore: 373,
    averageScore: 385,
    enrollmentPlan: 4
  },
  {
    schoolId: '', // 部署前需替换为实际schoolId
    schoolName: '复旦大学',
    year: '2023',
    majorName: '金融学',
    category: '经管类',
    lowestScore: 370,
    averageScore: 382,
    enrollmentPlan: 3
  },
  {
    schoolId: '', // 部署前需替换为实际schoolId
    schoolName: '复旦大学',
    year: '2022',
    majorName: '临床医学',
    category: '医学类',
    lowestScore: 369,
    averageScore: 380,
    enrollmentPlan: 4
  }
];

// 云函数入口函数
exports.main = async (event, context) => {
  try {
    console.log('开始批量添加分数线数据');
    
    // 查询已添加的学校ID
    if (event.updateSchoolIds) {
      const schoolsResult = await db.collection('schools').where({}).get();
      const schools = schoolsResult.data;
      
      // 更新分数线数据中的学校ID
      for (let score of scoresData) {
        const school = schools.find(s => s.name === score.schoolName);
        if (school) {
          score.schoolId = school._id;
        }
      }
    }
    
    // 清空现有数据（如果需要）
    if (event.clearExisting) {
      await db.collection('scores').where({}).remove();
      console.log('已清空现有分数线数据');
    }
    
    // 批量添加数据
    for (const score of scoresData) {
      if (!score.schoolId) {
        console.warn(`跳过添加分数线数据: ${score.schoolName} - ${score.majorName}, 因为没有找到对应的学校ID`);
        continue;
      }
      
      await db.collection('scores').add({
        data: {
          ...score,
          createTime: db.serverDate()
        }
      });
      console.log(`已添加分数线数据: ${score.schoolName} - ${score.majorName} (${score.year}年)`);
    }
    
    return {
      success: true,
      message: `成功添加 ${scoresData.length} 条分数线数据`,
      count: scoresData.length
    };
  } catch (error) {
    console.error('添加分数线数据失败:', error);
    return {
      success: false,
      error: error
    };
  }
} 