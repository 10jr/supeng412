/*
  姓名：【苏鹏】 | 学号：【24002120412】 | 时间：2026-12-09 | 大模型：Trae 大模型
  功能：后端服务入口，加载环境变量，创建 Express 应用，开放跨域，托管前端静态资源，挂载 /api 路由，监听 8412 端口
*/
require('dotenv').config();

const sp_express = require('express');
const sp_cors = require('cors');
const sp_path = require('path');
const sp_apiRouter = require('./routes/sp_api');

// 创建 Express 应用
const sp_app = sp_express();
// 端口固定为 8412
const sp_PORT = process.env.PORT || 8412;

// 开放全部跨域访问（仅用于课程作业）
sp_app.use(sp_cors());
// 解析 JSON 请求体
sp_app.use(sp_express.json());
// 托管 frontend/ 静态资源目录
sp_app.use(sp_express.static(sp_path.join(__dirname, '..', 'frontend')));
// 所有接口以 /api/ 为前缀
sp_app.use('/api', sp_apiRouter);

// 启动 HTTP 服务并监听端口
function sp_startServer() {
  sp_app.listen(sp_PORT, function () {
    console.log('Server running at http://localhost:' + sp_PORT);
  });
}

sp_startServer();

module.exports = sp_app;
