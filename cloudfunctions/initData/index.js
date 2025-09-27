// 云函数入口文件
// 云函数入口文件
const cloud = require('wx-server-sdk')

cloud.init({
  env: cloud.DYNAMIC_CURRENT_ENV
})

const db = cloud.database()

// 云函数入口函数
exports.main = async (event, context) => {
  console.log('initData云函数被调用，参数：', event)
  
  // 如果只是检查数据库状态
  if (event.checkOnly) {
    try {
      // 检查schools集合是否存在并有数据
      const schoolCount = await db.collection('schools').count()
      const initialized = schoolCount.total > 0
      console.log('检查数据库初始化状态结果:', { initialized, total: schoolCount.total })
      
      return {
        success: true,
        initialized,
        message: initialized ? '数据库已初始化' : '数据库未初始化'
      }
    } catch (error) {
      // 如果集合不存在，会抛出异常
      console.log('检查数据库状态时出错:', error)
      return {
        success: true,
        initialized: false,
        message: '数据库未初始化'
      }
    }
  }
  
  // 否则执行正常的初始化流程
  try {
    console.log('开始执行数据库初始化流程...')
    // 初始化学校数据
    await initCollection('schools', [
      { name: '北京大学', logo: '/images/schools/pku.png', location: '北京', type: '综合', rank: 1, 
        intro: '北京大学是中国第一所国立综合性大学，也是当时中国最高教育行政机关，开创了中国近代高等教育的先河。', 
        veterans_policy: '2023年接收退役士兵考研，专项计划招生名额10人。',
        enrollment_guide: '具体招生人数及要求请见当年招生简章。' },
      { name: '清华大学', logo: '/images/schools/thu.png', location: '北京', type: '理工', rank: 2,
        intro: '清华大学是中国著名高等学府，坐落于北京西北郊，是中国高层次人才培养和科学技术研究的重要基地。',
        veterans_policy: '2023年接收退役士兵考研，专项计划招生名额8人。',
        enrollment_guide: '具体招生人数及要求请见当年招生简章。' },
      { name: '复旦大学', logo: '/images/schools/fudan.png', location: '上海', type: '综合', rank: 3,
        intro: '复旦大学创建于1905年，是一所世界知名的综合性研究型大学。',
        veterans_policy: '2023年接收退役士兵考研，专项计划招生名额5人。',
        enrollment_guide: '具体招生人数及要求请见当年招生简章。' },
      { name: '浙江大学', logo: '/images/schools/zju.png', location: '浙江', type: '综合', rank: 4,
        intro: '浙江大学是一所历史悠久、声誉卓著的高等学府。',
        veterans_policy: '2023年接收退役士兵考研，专项计划招生名额6人。',
        enrollment_guide: '具体招生人数及要求请见当年招生简章。' },
      { name: '上海交通大学', logo: '/images/schools/sjtu.png', location: '上海', type: '理工', rank: 5,
        intro: '上海交通大学是我国历史最悠久的高等学府之一。',
        veterans_policy: '2023年接收退役士兵考研，专项计划招生名额7人。',
        enrollment_guide: '具体招生人数及要求请见当年招生简章。' }
    ]);

    // 初始化专业数据
    await initCollection('majors', [
      { name: '计算机科学与技术', category: '工学', schools: ['北京大学', '清华大学', '复旦大学', '浙江大学'],
        intro: '计算机科学与技术是研究计算机及其周边各种设备、软件等信息处理系统的设计与实现的学科。',
        career: '毕业生可在IT企业、互联网公司、科研院所等单位从事软件开发、系统设计等工作。',
        veterans_advantage: '退役士兵在申请该专业时，可获得初试加分，具体分值以当年政策为准。' },
      { name: '软件工程', category: '工学', schools: ['北京大学', '清华大学', '浙江大学'],
        intro: '软件工程专注于应用系统化、规范化、可量化的方法进行软件开发、运行和维护。',
        career: '毕业生可在软件公司、互联网企业等单位从事软件设计、开发、测试等工作。',
        veterans_advantage: '退役士兵在申请该专业时，可获得初试加分，具体分值以当年政策为准。' },
      { name: '人工智能', category: '工学', schools: ['清华大学', '复旦大学'],
        intro: '人工智能是研究如何使计算机实现类人智能的科学与工程。',
        career: '毕业生可在科技公司、研究所等单位从事算法研发、智能系统开发等工作。',
        veterans_advantage: '退役士兵在申请该专业时，可获得初试加分，具体分值以当年政策为准。' },
      { name: '电子信息工程', category: '工学', schools: ['清华大学', '上海交通大学'],
        intro: '电子信息工程主要研究信息的获取、处理、传输、存储和应用。',
        career: '毕业生可在通信、电子、计算机等行业从事研发、设计等工作。',
        veterans_advantage: '退役士兵在申请该专业时，可获得初试加分，具体分值以当年政策为准。' }
    ]);

    // 初始化政策数据
    await initCollection('policies', [
      { title: '2023年全国硕士研究生招生考试公告', date: '2023-09-10', category: '招生', 
        content: '2023年全国硕士研究生招生考试初试定于2022年12月24日至25日，超过3小时的考试科目在12月26日进行。考试分初试和复试两个阶段。初试方式均为笔试。',
        tag: '重要' },
      { title: '2023年退役大学生士兵专项硕士研究生招生计划', date: '2023-09-15', category: '专项', 
        content: '为贯彻落实中央关于退役大学生士兵专项硕士研究生招生计划的精神，2023年将继续实施"退役大学生士兵"专项硕士研究生招生计划。',
        tag: '专项计划' },
      { title: '关于做好2023年退役大学生士兵免试攻读硕士研究生工作的通知', date: '2023-09-20', category: '免试', 
        content: '根据教育部有关文件精神，为做好我校2023年接收退役大学生士兵免试攻读硕士研究生工作，现将有关事项通知如下。',
        tag: '免试政策' },
      { title: '2023年退役士兵考研优惠政策解读', date: '2023-10-01', category: '政策解读', 
        content: '为鼓励更多退役士兵参加研究生考试，国家出台了一系列优惠政策，包括初试加分、专项计划、学费减免等。本文将详细解读这些政策内容及申请条件。',
        tag: '优惠政策' }
    ]);

    // 初始化考研分数数据
    await initCollection('scores', [
      { school: '北京大学', major: '计算机科学与技术', year: 2022, 
        general_line: { total: 350, english: 60, politics: 60, professional: 90 },
        veterans_line: { total: 330, english: 55, politics: 55, professional: 85 },
        note: '2022年退役士兵考生总分线降低20分，单科线降低5分。' },
      { school: '清华大学', major: '软件工程', year: 2022, 
        general_line: { total: 360, english: 60, politics: 60, professional: 90 },
        veterans_line: { total: 340, english: 55, politics: 55, professional: 85 },
        note: '2022年退役士兵考生总分线降低20分，单科线降低5分。' },
      { school: '复旦大学', major: '人工智能', year: 2022, 
        general_line: { total: 345, english: 60, politics: 55, professional: 90 },
        veterans_line: { total: 325, english: 55, politics: 50, professional: 85 },
        note: '2022年退役士兵考生总分线降低20分，单科线降低5分。' }
    ]);

    // 初始化考研经验分享数据
    await initCollection('experiences', [
      { title: '从军营到大学校园 - 我的考研之路', author: '王军', avatar: '/images/avatar/user1.png',
        content: '我是一名服役5年的退役士兵，2022年考入北京大学计算机系。回顾我的考研之路，有几点经验与大家分享...',
        createTime: '2023-03-15', likes: 45, school: '北京大学', major: '计算机科学与技术' },
      { title: '退役士兵如何高效备考?', author: '李强', avatar: '/images/avatar/user2.png',
        content: '作为一名退役士兵，我深知时间对我们来说多么宝贵。如何在有限的时间内高效备考？我有以下建议...',
        createTime: '2023-04-10', likes: 38, school: '清华大学', major: '软件工程' }
    ]);
    
    // 创建一个测试记录，确认功能
    try {
      await db.createCollection('test_collection')
      console.log('成功创建测试集合')
    } catch (err) {
      console.log('创建测试集合失败或已存在：', err)
    }
    
    const testResult = await db.collection('test_collection').add({
      data: {
        test: true,
        timestamp: db.serverDate(),
        message: '测试记录'
      }
    })
    
    console.log('测试记录创建成功：', testResult)
    
    return {
      success: true,
      message: '数据初始化成功',
      test_result: testResult
    }
  } catch (error) {
    console.error('初始化过程出错：', error)
    return {
      success: false,
      message: '初始化失败',
      error: error
    }
  }
}

// 初始化集合数据
async function initCollection(collectionName, data) {
  console.log(`开始初始化 ${collectionName} 集合...`)
  
  try {
    // 尝试创建集合（如果不存在的话）
    try {
      await db.createCollection(collectionName)
      console.log(`成功创建 ${collectionName} 集合`)
    } catch (e) {
      // 如果集合已存在，会抛出错误，但我们可以忽略
      console.log(`集合 ${collectionName} 已存在或创建失败: ${e.message}`)
    }
    
    const collection = db.collection(collectionName)
    
    // 清空集合
    try {
      const res = await collection.where({
        _id: db.command.exists(true)
      }).remove()
      console.log(`清空 ${collectionName} 集合成功`)
    } catch (e) {
      console.error(`清空 ${collectionName} 集合失败: ${e.message}`)
    }
    
    // 批量添加数据
    console.log(`开始向 ${collectionName} 中添加 ${data.length} 条数据`)
    for (let item of data) {
      try {
        await collection.add({
          data: item
        })
      } catch (e) {
        console.error(`向 ${collectionName} 添加数据失败: ${e.message}`, item)
      }
    }
    console.log(`${collectionName} 集合初始化完成`)
  } catch (error) {
    console.error(`初始化 ${collectionName} 集合时发生错误:`, error)
    throw error
  }
}