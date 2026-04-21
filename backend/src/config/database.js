// ============================================
// 心晴 - 数据库配置
// ============================================

const mysql = require('mysql2/promise');
const config = require('./index');
const logger = require('../utils/logger');

let pool = null;
let isConnected = false;

async function connectDB() {
  try {
    logger.info('正在连接数据库...', {
      host: config.database.host,
      port: config.database.port,
      database: config.database.name,
      user: config.database.user
    });
    
    pool = mysql.createPool({
      host: config.database.host,
      port: config.database.port,
      user: config.database.user,
      password: config.database.password,
      database: config.database.name,
      waitForConnections: true,
      connectionLimit: config.database.poolSize,
      queueLimit: 0,
      enableKeepAlive: true,
      keepAliveInitialDelay: 0,
      charset: 'utf8mb4',
      timezone: '+08:00',
      connectTimeout: 10000,
    });

    // 测试连接
    const connection = await pool.getConnection();
    logger.info('✓ MySQL连接池创建成功');
    connection.release();
    
    isConnected = true;
    
    return pool;
  } catch (error) {
    logger.error('✗ 数据库连接失败: ' + error.message);
    logger.warn('⚠ 将使用演示模式运行');
    isConnected = false;
    return null;
  }
}

function getPool() {
  return pool;
}

function isDatabaseConnected() {
  return isConnected;
}

module.exports = {
  connectDB,
  getPool,
  isDatabaseConnected,
};
