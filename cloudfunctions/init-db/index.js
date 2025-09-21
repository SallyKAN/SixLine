// 数据库初始化云函数
const cloud = require('wx-server-sdk')

cloud.init({ env: cloud.DYNAMIC_CURRENT_ENV })
const db = cloud.database()

exports.main = async (event, context) => {
  console.log('开始初始化数据库集合...')
  
  // 需要创建的集合列表
  const collections = [
    'challenges',           // 挑战数据
    'users',               // 用户数据
    'target_verifications', // 目标验证数据
    'notifications',       // 通知数据
    'connections'          // 连接数据
  ]
  
  const results = []
  
  for (const collectionName of collections) {
    try {
      // 尝试获取集合信息
      const result = await db.collection(collectionName).limit(1).get()
      results.push({ collection: collectionName, status: '已存在' })
      console.log(`集合 ${collectionName} 已存在`)
    } catch (error) {
      if (error.errCode === -502005) {
        // 集合不存在，尝试创建
        try {
          // 添加一个临时文档来创建集合
          await db.collection(collectionName).add({
            data: {
              _temp: true,
              createTime: Date.now()
            }
          })
          
          // 删除临时文档
          const tempDocs = await db.collection(collectionName)
            .where({ _temp: true })
            .get()
          
          for (const doc of tempDocs.data) {
            await db.collection(collectionName).doc(doc._id).remove()
          }
          
          results.push({ collection: collectionName, status: '创建成功' })
          console.log(`✅ 集合 ${collectionName} 创建成功`)
        } catch (createError) {
          results.push({ collection: collectionName, status: '创建失败', error: createError.message })
          console.error(`❌ 创建集合 ${collectionName} 失败:`, createError)
        }
      } else {
        results.push({ collection: collectionName, status: '检查失败', error: error.message })
        console.error(`❌ 检查集合 ${collectionName} 时出错:`, error)
      }
    }
  }
  
  console.log('数据库初始化完成！')
  return { 
    success: true, 
    message: '数据库初始化完成',
    results: results
  }
}
