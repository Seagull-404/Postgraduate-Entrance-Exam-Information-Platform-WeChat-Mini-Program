// 云函数入口文件
const cloud = require('wx-server-sdk')

cloud.init({ env: cloud.DYNAMIC_CURRENT_ENV }) // 使用当前云环境

const db = cloud.database()
const _ = db.command
const $ = db.command.aggregate

// 云函数入口函数
exports.main = async (event, context) => {
  const wxContext = cloud.getWXContext()
  
  try {
    const {
      page = 1,
      pageSize = 10,
      category = '',
      searchKey = ''
    } = event
    
    // 查询条件
    const condition = {}
    
    // 如果有分类条件
    if (category) {
      condition.category = category
    }
    
    // 如果有搜索关键词
    if (searchKey) {
      // 在标题或内容中搜索关键词
      condition.title = db.RegExp({
        regexp: searchKey,
        options: 'i', // 不区分大小写
      })
    }
    
    // 计算总数
    const countResult = await db.collection('policies').where(condition).count()
    const total = countResult.total
    
    // 查询政策列表
    const policies = await db.collection('policies')
      .where(condition)
      .skip((page - 1) * pageSize)
      .limit(pageSize)
      .orderBy('publishTime', 'desc') // 按发布时间倒序
      .get()
    
    return {
      code: 0,
      message: '获取政策列表成功',
      data: policies.data,
      total,
      pageInfo: {
        page,
        pageSize,
        total,
        pages: Math.ceil(total / pageSize)
      }
    }
  } catch (err) {
    console.error('获取政策列表失败：', err)
    return {
      code: 1,
      message: '获取政策列表失败',
      error: err
    }
  }
} 