/*
  姓名：【苏鹏】 | 学号：【24002120412】 | 时间：2026-12-09 | 大模型：Trae 大模型
  功能：/api 前缀下的路由集合，包含统一响应格式与健康检查接口
*/
const sp_express = require('express');
const sp_router = sp_express.Router();

// 构造统一成功响应：{ code:0, msg, data }
function sp_ok(sp_data, sp_msg) {
  return { code: 0, msg: sp_msg || 'success', data: sp_data || {} };
}

// 构造统一失败响应：{ code:非0, msg, data }
function sp_fail(sp_msg, sp_code) {
  return { code: sp_code || 1, msg: sp_msg || 'error', data: {} };
}

// 健康检查接口：验证服务是否存活
sp_router.get('/health', function (sp_req, sp_res) {
  sp_res.json(sp_ok({ status: 'up', time: new Date().toISOString() }, '服务正常'));
});

module.exports = sp_router;
