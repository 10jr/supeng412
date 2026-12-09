/*
  姓名：【苏鹏】 | 学号：【24002120412】 | 时间：2026-12-09 | 大模型：Trae 大模型
  功能：创建 MySQL 连接池，凭据全部来自 backend/.env，不在代码中硬编码
*/
const sp_mysql = require('mysql2/promise');
require('dotenv').config();

// 根据 .env 中的变量创建连接池（未配置 DB_NAME 时不指定库，延迟到查询时再 USE）
const sp_pool = sp_mysql.createPool({
  host: process.env.DB_HOST || '127.0.0.1',
  port: Number(process.env.DB_PORT) || 3306,
  user: process.env.DB_USER || 'root',
  password: process.env.DB_PASSWORD || '',
  database: process.env.DB_NAME || undefined,
  waitForConnections: true,
  connectionLimit: 10,
  queueLimit: 0
});

module.exports = sp_pool;
