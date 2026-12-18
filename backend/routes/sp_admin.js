/*
  姓名：【苏鹏】 | 学号：【24002120412】 | 时间：2026-12-09 | 大模型：DeepSeek-V4.1-Flash
  功能：后台管理接口（挂载于 /api/admin），包含管理员登录、用户/图集/地点三实体增删改查、仪表盘统计
*/
const sp_express = require('express');
const sp_pool = require('../config/sp_db');

const sp_router = sp_express.Router();

// 统一响应格式
function sp_ok(sp_data, sp_msg) {
  return { code: 0, msg: sp_msg || 'success', data: sp_data || {} };
}
function sp_fail(sp_msg, sp_code) {
  return { code: sp_code || 1, msg: sp_msg || 'error', data: {} };
}

// 三个业务实体的表结构白名单配置（表名、字段、搜索字段、排序）
const sp_entities = {
  user: {
    table: 'sp_user',
    fields: ['username', 'nickname', 'phone', 'password', 'avatar', 'status', 'create_time'],
    search: ['username', 'nickname', 'phone'],
    order: 'id ASC'
  },
  gallery: {
    table: 'sp_gallery',
    fields: ['title', 'description', 'img_url', 'category', 'create_time'],
    search: ['title', 'category'],
    order: 'create_time DESC, id DESC'
  },
  poi: {
    table: 'sp_poi',
    fields: ['name', 'address', 'category', 'lng', 'lat', 'tel', 'rating', 'create_time'],
    search: ['name', 'address', 'category'],
    order: 'id DESC'
  }
};

// 令牌校验中间件：校验 Authorization 中的令牌是否有效且未过期（2 小时）
function sp_checkToken(sp_req, sp_res, sp_next) {
  const sp_auth = sp_req.headers.authorization || '';
  const sp_token = sp_auth.replace(/^Bearer\s+/i, '');
  let sp_decoded = '';
  try {
    sp_decoded = Buffer.from(sp_token, 'base64').toString('utf8');
  } catch (sp_e) {
    sp_decoded = '';
  }
  const sp_parts = sp_decoded.split(':');
  const sp_user = sp_parts[0];
  const sp_time = Number(sp_parts[1]);

  if (!sp_user || sp_user !== (process.env.ADMIN_USER || 'admin')
    || !sp_time || Date.now() - sp_time > 2 * 3600 * 1000) {
    return sp_res.status(401).json(sp_fail('未登录或登录已过期', 401));
  }
  sp_next();
}

// 管理员登录
sp_router.post('/login', function (sp_req, sp_res) {
  const sp_username = (sp_req.body.username || '').trim();
  const sp_password = sp_req.body.password || '';
  const sp_adminUser = process.env.ADMIN_USER || 'admin';
  const sp_adminPass = process.env.ADMIN_PASSWORD || '060701';

  if (sp_username !== sp_adminUser || sp_password !== sp_adminPass) {
    console.log('[admin/login] 登录失败：' + sp_username);
    return sp_res.json(sp_fail('账号或密码错误', 2));
  }

  const sp_token = Buffer.from(sp_adminUser + ':' + Date.now()).toString('base64');
  console.log('[admin/login] 登录成功：' + sp_username);
  return sp_res.json(sp_ok({ token: sp_token, username: sp_adminUser }, '登录成功'));
});

// 仪表盘统计：数字卡片 + 分类柱状图 + 内容类型占比 + 近 7 天新增折线
sp_router.get('/stats', sp_checkToken, async function (sp_req, sp_res) {
  try {
    const [[sp_news]] = await sp_pool.query('SELECT COUNT(*) AS sp_total FROM sp_news');
    const [[sp_gallery]] = await sp_pool.query('SELECT COUNT(*) AS sp_total FROM sp_gallery');
    const [[sp_poi]] = await sp_pool.query('SELECT COUNT(*) AS sp_total FROM sp_poi');
    const [sp_cateRows] = await sp_pool.query(
      'SELECT category AS sp_name, COUNT(*) AS sp_value FROM sp_poi GROUP BY category ORDER BY sp_value DESC');
    const [sp_newsCate] = await sp_pool.query(
      'SELECT source AS sp_name, COUNT(*) AS sp_value FROM sp_news GROUP BY source ORDER BY sp_value DESC LIMIT 6');

    // 近 7 天新增内容统计
    const sp_days = [];
    for (let sp_i = 6; sp_i >= 0; sp_i--) {
      const sp_d = new Date(Date.now() - sp_i * 86400000);
      sp_days.push(sp_d.toISOString().slice(0, 10));
    }
    const [sp_newsDay] = await sp_pool.query(
      "SELECT DATE_FORMAT(publish_time, '%Y-%m-%d') AS sp_day, COUNT(*) AS sp_value FROM sp_news "
      + 'WHERE publish_time >= DATE_SUB(CURDATE(), INTERVAL 6 DAY) GROUP BY sp_day');
    const [sp_galleryDay] = await sp_pool.query(
      "SELECT DATE_FORMAT(create_time, '%Y-%m-%d') AS sp_day, COUNT(*) AS sp_value FROM sp_gallery "
      + 'WHERE create_time >= DATE_SUB(CURDATE(), INTERVAL 6 DAY) GROUP BY sp_day');
    const [sp_poiDay] = await sp_pool.query(
      "SELECT DATE_FORMAT(create_time, '%Y-%m-%d') AS sp_day, COUNT(*) AS sp_value FROM sp_poi "
      + 'WHERE create_time >= DATE_SUB(CURDATE(), INTERVAL 6 DAY) GROUP BY sp_day');

    const sp_dayMap = {};
    sp_days.forEach(function (sp_d) { sp_dayMap[sp_d] = 0; });
    [sp_newsDay, sp_galleryDay, sp_poiDay].forEach(function (sp_arr) {
      sp_arr.forEach(function (sp_row) {
        if (sp_dayMap[sp_row.sp_day] !== undefined) {
          sp_dayMap[sp_row.sp_day] += Number(sp_row.sp_value);
        }
      });
    });

    return sp_res.json(sp_ok({
      sp_cards: {
        sp_newsTotal: Number(sp_news.sp_total),
        sp_galleryTotal: Number(sp_gallery.sp_total),
        sp_poiTotal: Number(sp_poi.sp_total),
        sp_categoryTotal: sp_cateRows.length
      },
      sp_poiCategory: sp_cateRows.map(function (sp_r) {
        return { sp_name: sp_r.sp_name, sp_value: Number(sp_r.sp_value) };
      }),
      sp_newsSource: sp_newsCate.map(function (sp_r) {
        return { sp_name: sp_r.sp_name, sp_value: Number(sp_r.sp_value) };
      }),
      sp_typeRatio: [
        { sp_name: '科技新闻', sp_value: Number(sp_news.sp_total) },
        { sp_name: '图文内容', sp_value: Number(sp_gallery.sp_total) },
        { sp_name: '地点信息', sp_value: Number(sp_poi.sp_total) }
      ],
      sp_recent7Days: sp_days.map(function (sp_d) {
        return { sp_name: sp_d, sp_value: sp_dayMap[sp_d] };
      })
    }, '统计成功'));
  } catch (sp_err) {
    console.error('[admin/stats] 异常：', sp_err);
    return sp_res.json(sp_fail('统计失败：' + sp_err.message, 5));
  }
});

// 列表查询（支持关键字搜索 + 分页）
sp_router.get('/:entity', sp_checkToken, async function (sp_req, sp_res) {
  const sp_cfg = sp_entities[sp_req.params.entity];
  if (!sp_cfg) {
    return sp_res.json(sp_fail('实体不存在，可选：news / gallery / poi', 2));
  }

  const sp_page = Math.max(1, Number(sp_req.query.page) || 1);
  const sp_pageSize = Math.min(50, Math.max(1, Number(sp_req.query.pageSize) || 10));
  const sp_keyword = (sp_req.query.keyword || '').trim();

  let sp_where = '';
  const sp_params = [];
  if (sp_keyword) {
    sp_where = ' WHERE ' + sp_cfg.search.map(function (sp_f) { return sp_f + ' LIKE ?'; }).join(' OR ');
    sp_cfg.search.forEach(function () { sp_params.push('%' + sp_keyword + '%'); });
  }

  try {
    const [[sp_count]] = await sp_pool.query(
      'SELECT COUNT(*) AS sp_total FROM ' + sp_cfg.table + sp_where, sp_params);
    const [sp_rows] = await sp_pool.query(
      'SELECT * FROM ' + sp_cfg.table + sp_where + ' ORDER BY ' + sp_cfg.order + ' LIMIT ? OFFSET ?',
      sp_params.concat([sp_pageSize, (sp_page - 1) * sp_pageSize]));

    return sp_res.json(sp_ok({
      sp_entity: sp_req.params.entity,
      sp_list: sp_rows,
      sp_total: Number(sp_count.sp_total),
      sp_page: sp_page,
      sp_pageSize: sp_pageSize
    }, '查询成功'));
  } catch (sp_err) {
    console.error('[admin/list] 异常：', sp_err);
    return sp_res.json(sp_fail('查询失败：' + sp_err.message, 5));
  }
});

// 新增
sp_router.post('/:entity', sp_checkToken, async function (sp_req, sp_res) {
  const sp_cfg = sp_entities[sp_req.params.entity];
  if (!sp_cfg) {
    return sp_res.json(sp_fail('实体不存在，可选：news / gallery / poi', 2));
  }

  const sp_cols = [];
  const sp_vals = [];
  sp_cfg.fields.forEach(function (sp_f) {
    if (sp_req.body[sp_f] !== undefined && sp_req.body[sp_f] !== '') {
      sp_cols.push(sp_f);
      sp_vals.push(sp_req.body[sp_f]);
    }
  });

  if (!sp_cols.length) {
    return sp_res.json(sp_fail('请求体缺少有效字段', 2));
  }

  try {
    const sp_sql = 'INSERT INTO ' + sp_cfg.table + ' (' + sp_cols.join(',') + ') VALUES ('
      + sp_cols.map(function () { return '?'; }).join(',') + ')';
    const [sp_result] = await sp_pool.query(sp_sql, sp_vals);
    console.log('[admin/create] ' + sp_cfg.table + ' 新增 id=' + sp_result.insertId);
    return sp_res.json(sp_ok({ sp_id: sp_result.insertId }, '新增成功'));
  } catch (sp_err) {
    console.error('[admin/create] 异常：', sp_err);
    return sp_res.json(sp_fail('新增失败：' + sp_err.message, 5));
  }
});

// 修改
sp_router.put('/:entity/:id', sp_checkToken, async function (sp_req, sp_res) {
  const sp_cfg = sp_entities[sp_req.params.entity];
  if (!sp_cfg) {
    return sp_res.json(sp_fail('实体不存在，可选：news / gallery / poi', 2));
  }

  const sp_sets = [];
  const sp_vals = [];
  sp_cfg.fields.forEach(function (sp_f) {
    if (sp_req.body[sp_f] !== undefined) {
      sp_sets.push(sp_f + ' = ?');
      sp_vals.push(sp_req.body[sp_f]);
    }
  });

  if (!sp_sets.length) {
    return sp_res.json(sp_fail('请求体缺少可修改字段', 2));
  }
  sp_vals.push(sp_req.params.id);

  try {
    const [sp_result] = await sp_pool.query(
      'UPDATE ' + sp_cfg.table + ' SET ' + sp_sets.join(', ') + ' WHERE id = ?', sp_vals);
    if (!sp_result.affectedRows) {
      return sp_res.json(sp_fail('记录不存在或内容未变化', 3));
    }
    console.log('[admin/update] ' + sp_cfg.table + ' 修改 id=' + sp_req.params.id);
    return sp_res.json(sp_ok({ sp_affected: sp_result.affectedRows }, '修改成功'));
  } catch (sp_err) {
    console.error('[admin/update] 异常：', sp_err);
    return sp_res.json(sp_fail('修改失败：' + sp_err.message, 5));
  }
});

// 删除
sp_router.delete('/:entity/:id', sp_checkToken, async function (sp_req, sp_res) {
  const sp_cfg = sp_entities[sp_req.params.entity];
  if (!sp_cfg) {
    return sp_res.json(sp_fail('实体不存在，可选：news / gallery / poi', 2));
  }

  try {
    const [sp_result] = await sp_pool.query(
      'DELETE FROM ' + sp_cfg.table + ' WHERE id = ?', [sp_req.params.id]);
    if (!sp_result.affectedRows) {
      return sp_res.json(sp_fail('记录不存在', 3));
    }
    console.log('[admin/delete] ' + sp_cfg.table + ' 删除 id=' + sp_req.params.id);
    return sp_res.json(sp_ok({ sp_affected: sp_result.affectedRows }, '删除成功'));
  } catch (sp_err) {
    console.error('[admin/delete] 异常：', sp_err);
    return sp_res.json(sp_fail('删除失败：' + sp_err.message, 5));
  }
});

module.exports = sp_router;
