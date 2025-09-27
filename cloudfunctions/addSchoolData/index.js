// 云函数入口文件
const cloud = require('wx-server-sdk')

cloud.init({
  env: cloud.DYNAMIC_CURRENT_ENV
})

const db = cloud.database()

// 示例学校数据
const schoolsData = [
  {
    name: '清华大学',
    location: '北京',
    type: '综合',
    ranking: 1,
    planCount: 25,
    logo: 'cloud://cloud1-8gqs074oe0b9c231.636c-cloud1-8gqs074oe0b9c231-1317953844/school_logos/tsinghua.png',
    introduction: '清华大学（Tsinghua University），简称"清华"，是中华人民共和国教育部直属的全国重点大学，位列"双一流"、"985工程"、"211工程"，入选"2011计划"、"珠峰计划"、"强基计划"、"111计划"，为九校联盟、松联盟、中国大学校长联谊会、亚洲大学联盟、环太平洋大学联盟、清华—剑桥—MIT低碳大学联盟成员，是一所综合性研究型大学。',
    soldierPolicy: '清华大学退役士兵专项计划招生人数稳定，每年提供约25个招生名额，涵盖多个专业方向。',
    website: 'https://www.tsinghua.edu.cn',
    phone: '010-62793001',
    email: 'admissions@tsinghua.edu.cn',
    address: '北京市海淀区清华大学',
    majors: ['计算机科学与技术', '电子信息工程', '机械工程', '土木工程', '环境工程'],
    tags: ['985', '211', '双一流']
  },
  {
    name: '北京大学',
    location: '北京',
    type: '综合',
    ranking: 2,
    planCount: 20,
    logo: 'cloud://cloud1-8gqs074oe0b9c231.636c-cloud1-8gqs074oe0b9c231-1317953844/school_logos/pku.png',
    introduction: '北京大学（Peking University），简称"北大"，是中华人民共和国教育部直属的全国重点大学，位列"双一流"、"985工程"、"211工程"，入选"2011计划"、"珠峰计划"、"强基计划"、"111计划"，为九校联盟、松联盟、中国大学校长联谊会、京港大学联盟、亚洲大学联盟、东亚研究型大学协会、国际研究型大学联盟、环太平洋大学联盟、东亚四大学论坛、国际应用科技开发协作网成员，是一所综合性研究型大学。',
    soldierPolicy: '北京大学积极响应国家政策，设立退役士兵专项计划，每年提供约20个招生名额，涵盖人文、社科、理工等多个学科门类。',
    website: 'https://www.pku.edu.cn',
    phone: '010-62751407',
    email: 'bdzsb@pku.edu.cn',
    address: '北京市海淀区颐和园路5号',
    majors: ['法学', '中国语言文学', '物理学', '化学', '生物科学'],
    tags: ['985', '211', '双一流']
  },
  {
    name: '复旦大学',
    location: '上海',
    type: '综合',
    ranking: 3,
    planCount: 18,
    logo: 'cloud://cloud1-8gqs074oe0b9c231.636c-cloud1-8gqs074oe0b9c231-1317953844/school_logos/fudan.png',
    introduction: '复旦大学（Fudan University），简称"复旦"，位于中国上海，是中华人民共和国教育部直属的全国重点大学，位列"双一流"、"985工程"、"211工程"，入选"2011计划"、"珠峰计划"、"强基计划"、"111计划"，为九校联盟、松联盟、中国大学校长联谊会、亚洲大学联盟、环太平洋大学联盟、东亚研究型大学协会、新工科教育国际联盟成员，是一所综合性研究型大学。',
    soldierPolicy: '复旦大学为退役士兵提供专项招生计划，每年约18个名额，涉及多个专业方向，并提供针对性的培养方案和奖助学金。',
    website: 'https://www.fudan.edu.cn',
    phone: '021-65642222',
    email: 'admission@fudan.edu.cn',
    address: '上海市杨浦区邯郸路220号',
    majors: ['临床医学', '金融学', '新闻学', '国际政治', '软件工程'],
    tags: ['985', '211', '双一流']
  },
  {
    name: '浙江大学',
    location: '杭州',
    type: '综合',
    ranking: 4,
    planCount: 22,
    logo: 'cloud://cloud1-8gqs074oe0b9c231.636c-cloud1-8gqs074oe0b9c231-1317953844/school_logos/zju.png',
    introduction: '浙江大学（Zhejiang University），简称"浙大"，位于中国浙江省杭州市，是中华人民共和国教育部直属的全国重点大学，位列"双一流"、"985工程"、"211工程"，入选"2011计划"、"珠峰计划"、"强基计划"、"111计划"，为九校联盟、松联盟、中国大学校长联谊会、亚洲大学联盟、环太平洋大学联盟、世界大学联盟成员，是一所综合性研究型大学。',
    soldierPolicy: '浙江大学设立退役士兵专项计划，提供约22个招生名额，在部分专业上有倾斜政策，并提供专项辅导和奖学金支持。',
    website: 'https://www.zju.edu.cn',
    phone: '0571-87951006',
    email: 'zsb@zju.edu.cn',
    address: '浙江省杭州市西湖区余杭塘路866号',
    majors: ['电气工程', '自动化', '机械设计制造及其自动化', '农学', '计算机科学与技术'],
    tags: ['985', '211', '双一流']
  },
  {
    name: '上海交通大学',
    location: '上海',
    type: '理工',
    ranking: 5,
    planCount: 20,
    logo: 'cloud://cloud1-8gqs074oe0b9c231.636c-cloud1-8gqs074oe0b9c231-1317953844/school_logos/sjtu.png',
    introduction: '上海交通大学（Shanghai Jiao Tong University），简称"上海交大"，位于中国上海，是中华人民共和国教育部直属的全国重点大学，位列"双一流"、"985工程"、"211工程"，入选"2011计划"、"珠峰计划"、"强基计划"、"111计划"，为九校联盟、松联盟、中国大学校长联谊会、东亚研究型大学协会、亚洲大学联盟、环太平洋大学联盟成员，是一所综合性研究型大学。',
    soldierPolicy: '上海交通大学每年为退役士兵提供约20个专项招生计划，着重在工程技术领域给予政策倾斜，并有针对性的学业辅导。',
    website: 'https://www.sjtu.edu.cn',
    phone: '021-34200000',
    email: 'zsb@sjtu.edu.cn',
    address: '上海市闵行区东川路800号',
    majors: ['船舶与海洋工程', '电子信息工程', '材料科学与工程', '生物医学工程', '航空航天工程'],
    tags: ['985', '211', '双一流']
  }
];

// 云函数入口函数
exports.main = async (event) => {
  try {
    const schoolData = {
      ...event,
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
      message: e.message
    }
  }
} 