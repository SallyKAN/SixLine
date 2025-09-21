// 数据库初始化脚本
// 这个脚本可以帮助创建必要的数据库集合

const cloud = require('wx-server-sdk')

// 初始化云开发环境
cloud.init({ env: cloud.DYNAMIC_CURRENT_ENV })
const db = cloud.database()

// 需要创建的集合列表
const collections = [
  'challenges',           // 挑战数据
  'users',               // 用户数据
  'target_verifications', // 目标验证数据
  'notifications',       // 通知数据
  'connections'          // 连接数据
]

async function initDatabase() {
  console.log('开始初始化数据库集合...')
  
  for (const collectionName of collections) {
    try {
      // 尝试获取集合信息
      const result = await db.collection(collectionName).limit(1).get()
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
          
          console.log(`✅ 集合 ${collectionName} 创建成功`)
        } catch (createError) {
          console.error(`❌ 创建集合 ${collectionName} 失败:`, createError)
        }
      } else {
        console.error(`❌ 检查集合 ${collectionName} 时出错:`, error)
      }
    }
  }
  
  console.log('数据库初始化完成！')
}

// 导出函数供云函数调用
exports.main = async (event, context) => {
  await initDatabase()
  return { success: true, message: '数据库初始化完成' }
}

// 如果直接运行此脚本
if (require.main === module) {
  initDatabase().catch(console.error)
}
