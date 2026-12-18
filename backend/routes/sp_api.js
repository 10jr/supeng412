/*
  姓名：【苏鹏】 | 学号：【24002120412】 | 时间：2026-12-09 | 大模型：Trae 大模型
  功能：/api 前缀下的路由集合，包含统一响应格式与健康检查接口
*/
const sp_express = require('express');
const sp_mysql = require('mysql2/promise');
// 引入数据库连接池，凭据全部来自 backend/.env
const sp_pool = require('../config/sp_db');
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

// 数据库连接测试接口：用请求体传入的用户名密码尝试连接 MySQL，返回版本或错误信息
// 连接配置（host/port/db）从 backend/.env 读取，不在代码中硬编码凭据
sp_router.post('/db-test', async function (sp_req, sp_res) {
  const sp_username = sp_req.body.username || process.env.DB_USER;
  const sp_password = sp_req.body.password || process.env.DB_PASSWORD;
  const sp_config = {
    host: process.env.DB_HOST || '127.0.0.1',
    port: Number(process.env.DB_PORT) || 3306,
    user: sp_username,
    password: sp_password,
    // MySQL 8 默认 caching_sha2_password，密码错误时需获取 RSA 公钥才能正确返回 Access denied；
    // 本地课程项目开启公钥获取，使连接测试的失败提示更准确（仅本地回环，风险可接受）
    allowPublicKeyRetrieval: true
  };
  // DB_NAME 为空时不指定数据库，SELECT VERSION() 无需选库
  if (process.env.DB_NAME) {
    sp_config.database = process.env.DB_NAME;
  }

  let sp_conn = null;
  try {
    sp_conn = await sp_mysql.createConnection(sp_config);
    const [sp_rows] = await sp_conn.query('SELECT VERSION() AS sp_version');
    return sp_res.json(sp_ok({ sp_version: sp_rows[0].sp_version }, '数据库连接成功'));
  } catch (sp_err) {
    return sp_res.json(sp_fail('数据库连接失败：' + sp_err.message, 1));
  } finally {
    if (sp_conn) {
      try { await sp_conn.end(); } catch (sp_e) { /* 忽略关闭异常 */ }
    }
  }
});

// 获取全部科技新闻：按发布时间倒序返回，统一 JSON 格式 { code, msg, data }
sp_router.get('/news', async function (sp_req, sp_res) {
  try {
    const [sp_rows] = await sp_pool.query(
      'SELECT id, title, summary, content, source, publish_time, cover_img FROM sp_news ORDER BY publish_time DESC, id DESC'
    );
    return sp_res.json(sp_ok({ list: sp_rows, total: sp_rows.length }, '获取新闻列表成功'));
  } catch (sp_err) {
    return sp_res.json(sp_fail('获取新闻列表失败：' + sp_err.message, 1));
  }
});

// 获取全部图文数据：按创建时间倒序返回，统一 JSON 格式 { code, msg, data }
sp_router.get('/gallery', async function (sp_req, sp_res) {
  try {
    const [sp_rows] = await sp_pool.query(
      'SELECT id, title, description, img_url, category, create_time FROM sp_gallery ORDER BY create_time DESC, id DESC'
    );
    return sp_res.json(sp_ok({ list: sp_rows, total: sp_rows.length }, '获取图文列表成功'));
  } catch (sp_err) {
    return sp_res.json(sp_fail('获取图文列表失败：' + sp_err.message, 1));
  }
});

// 获取地点库数据：可按 keyword 模糊匹配名称/地址/分类，供探索页与搜索结果页使用
sp_router.get('/poi', async function (sp_req, sp_res) {
  const sp_keyword = (sp_req.query.keyword || '').trim();
  const sp_limit = Math.min(50, Math.max(1, Number(sp_req.query.limit) || 50));
  let sp_where = '';
  const sp_params = [];
  if (sp_keyword) {
    sp_where = ' WHERE name LIKE ? OR address LIKE ? OR category LIKE ?';
    sp_params.push('%' + sp_keyword + '%', '%' + sp_keyword + '%', '%' + sp_keyword + '%');
  }
  try {
    const [sp_rows] = await sp_pool.query(
      'SELECT id, name, address, category, lng, lat, tel, rating, create_time FROM sp_poi'
      + sp_where + ' ORDER BY id ASC LIMIT ?', sp_params.concat([sp_limit])
    );
    return sp_res.json(sp_ok({ list: sp_rows, total: sp_rows.length }, '获取地点列表成功'));
  } catch (sp_err) {
    console.error('[poi] 异常：', sp_err);
    return sp_res.json(sp_fail('获取地点列表失败：' + sp_err.message, 1));
  }
});

// 数据库表结构总览：返回四张表的字段结构与前 8 条数据，供 db.html 展示
sp_router.get('/db/tables', async function (sp_req, sp_res) {
  const sp_tables = [
    { sp_name: 'sp_news', sp_label: '科技新闻' },
    { sp_name: 'sp_gallery', sp_label: '图文内容' },
    { sp_name: 'sp_poi', sp_label: '地点信息' },
    { sp_name: 'sp_user', sp_label: '用户信息' }
  ];
  try {
    const sp_out = [];
    for (const sp_t of sp_tables) {
      const [[sp_meta]] = await sp_pool.query(
        'SELECT TABLE_COMMENT AS sp_comment FROM information_schema.tables '
        + 'WHERE table_schema = DATABASE() AND table_name = ?', [sp_t.sp_name]);
      const [sp_cols] = await sp_pool.query(
        'SELECT COLUMN_NAME AS sp_field, COLUMN_TYPE AS sp_type, IS_NULLABLE AS sp_nullable, '
        + 'COLUMN_KEY AS sp_key, COLUMN_DEFAULT AS sp_default, COLUMN_COMMENT AS sp_comment '
        + 'FROM information_schema.columns WHERE table_schema = DATABASE() AND table_name = ? '
        + 'ORDER BY ORDINAL_POSITION', [sp_t.sp_name]);
      const [sp_data] = await sp_pool.query('SELECT * FROM `' + sp_t.sp_name + '` ORDER BY id ASC LIMIT 8');
      const [[sp_cnt]] = await sp_pool.query('SELECT COUNT(*) AS sp_total FROM `' + sp_t.sp_name + '`');
      sp_out.push({
        sp_name: sp_t.sp_name,
        sp_label: sp_t.sp_label,
        sp_comment: sp_meta ? sp_meta.sp_comment : '',
        sp_total: Number(sp_cnt.sp_total),
        sp_columns: sp_cols,
        sp_data: sp_data
      });
    }
    console.log('[db/tables] 返回 ' + sp_out.length + ' 张表的结构');
    return sp_res.json(sp_ok({ list: sp_out }, '获取数据库表结构成功'));
  } catch (sp_err) {
    console.error('[db/tables] 异常：', sp_err);
    return sp_res.json(sp_fail('获取数据库表结构失败：' + sp_err.message, 5));
  }
});

// 高德 POI 关键字搜索（后端代理）：Key 从 .env 读取，不下发到前端
sp_router.get('/amap/search', async function (sp_req, sp_res) {
  const sp_keywords = (sp_req.query.keywords || '').trim();
  const sp_city = (sp_req.query.city || '大连').trim();
  const sp_page = Number(sp_req.query.page) || 1;
  const sp_offset = Number(sp_req.query.offset) || 20;

  if (!sp_keywords) {
    return sp_res.json(sp_fail('缺少搜索关键字 keywords', 2));
  }
  if (!process.env.AMAP_WEB_KEY) {
    return sp_res.json(sp_fail('未配置 AMAP_WEB_KEY，请检查 backend/.env', 3));
  }

  try {
    const sp_url = 'https://restapi.amap.com/v3/place/text?key=' + encodeURIComponent(process.env.AMAP_WEB_KEY)
      + '&keywords=' + encodeURIComponent(sp_keywords)
      + '&city=' + encodeURIComponent(sp_city)
      + '&citylimit=false&offset=' + sp_offset
      + '&page=' + sp_page
      + '&extensions=all';
    const sp_remote = await fetch(sp_url);
    const sp_json = await sp_remote.json();
    console.log('[amap/search]', sp_keywords, sp_city, 'status=' + sp_json.status, sp_json.info);

    if (sp_json.status !== '1') {
      return sp_res.json(sp_fail('高德接口返回失败：' + sp_json.info + '（' + sp_json.infocode + '）', 4));
    }

    const sp_list = (sp_json.pois || []).map(function (sp_poi) {
      const sp_loc = (sp_poi.location || '').split(',');
      const sp_photo = (sp_poi.photos && sp_poi.photos.length) ? sp_poi.photos[0].url : '';
      const sp_biz = sp_poi.biz_ext || {};
      return {
        sp_id: sp_poi.id,
        sp_name: sp_poi.name,
        sp_type: sp_poi.type,
        sp_address: sp_poi.address || '',
        sp_tel: sp_poi.tel || '',
        sp_lng: Number(sp_loc[0]) || 0,
        sp_lat: Number(sp_loc[1]) || 0,
        sp_photo: sp_photo,
        sp_rating: sp_biz.rating || '',
        sp_cost: sp_biz.cost || '',
        sp_cityname: sp_poi.cityname || '',
        sp_adname: sp_poi.adname || ''
      };
    });

    return sp_res.json(sp_ok({
      keywords: sp_keywords,
      city: sp_city,
      list: sp_list,
      total: Number(sp_json.count) || sp_list.length
    }, '搜索成功'));
  } catch (sp_err) {
    return sp_res.json(sp_fail('搜索失败：' + sp_err.message, 5));
  }
});

// AI 智能助手：后端代理调用硅基流动大模型，Key 只存在 backend/.env，不下发到前端
sp_router.post('/ai/chat', async function (sp_req, sp_res) {
  const sp_question = (sp_req.body.question || '').trim();

  if (!sp_question) {
    return sp_res.json(sp_fail('缺少问题内容 question', 2));
  }
  if (!process.env.SILICONFLOW_API_KEY) {
    return sp_res.json(sp_fail('未配置 SILICONFLOW_API_KEY，请检查 backend/.env', 3));
  }

  try {
    const sp_model = process.env.SILICONFLOW_MODEL || 'Qwen/Qwen2.5-7B-Instruct';
    const sp_payload = {
      model: sp_model,
      messages: [
        {
          role: 'system',
          content: '你是高德地图出行助手，回答要简洁友好，围绕地点推荐、路线出行、周边美食与景点给出建议，控制在 150 字以内。'
        },
        { role: 'user', content: sp_question }
      ],
      temperature: 0.7,
      max_tokens: 512,
      stream: false
    };

    const sp_remote = await fetch('https://api.siliconflow.cn/v1/chat/completions', {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        'Authorization': 'Bearer ' + process.env.SILICONFLOW_API_KEY
      },
      body: JSON.stringify(sp_payload),
      signal: AbortSignal.timeout(30000)
    });

    const sp_json = await sp_remote.json();
    console.log('[ai/chat] 模型=' + sp_model + ' status=' + sp_remote.status);

    if (!sp_remote.ok) {
      const sp_errMsg = (sp_json && (sp_json.message || (sp_json.error && sp_json.error.message)))
        || ('HTTP ' + sp_remote.status);
      return sp_res.json(sp_fail('大模型接口返回失败：' + sp_errMsg, 4));
    }

    const sp_answer = (sp_json.choices && sp_json.choices[0] && sp_json.choices[0].message)
      ? sp_json.choices[0].message.content
      : '';
    if (!sp_answer) {
      return sp_res.json(sp_fail('大模型未返回内容', 5));
    }

    return sp_res.json(sp_ok({
      question: sp_question,
      answer: sp_answer,
      model: sp_model
    }, '回答成功'));
  } catch (sp_err) {
    console.error('[ai/chat] 异常：', sp_err);
    return sp_res.json(sp_fail('调用大模型失败：' + sp_err.message, 5));
  }
});

module.exports = sp_router;
