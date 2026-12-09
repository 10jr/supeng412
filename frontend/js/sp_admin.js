/*
  姓名：【苏鹏】 | 学号：【24002120412】 | 时间：2026-12-09 | 大模型：DeepSeek-V4.1-Flash
  功能：后台管理页逻辑，调用 /api/admin 完成登录、三实体列表查询/搜索/分页、新增、编辑、删除
*/
(function () {
  'use strict';

  /* 接口基地址：兼容 file:// 直接打开 */
  var sp_apiBase = (window.location.protocol === 'file:') ? 'http://localhost:8412' : window.location.origin;
  var sp_adminApi = sp_apiBase + '/api/admin';

  var sp_token = localStorage.getItem('sp_admin_token') || '';
  var sp_entity = 'news';
  var sp_page = 1;
  var sp_pageSize = 8;
  var sp_keyword = '';
  var sp_total = 0;
  var sp_editing = null; /* 当前编辑的记录，null 表示新增 */

  /* 三个实体的表格列与表单字段配置 */
  var sp_entityCfg = {
    news: {
      label: '科技新闻',
      columns: [
        { k: 'id', t: 'ID' },
        { k: 'title', t: '标题' },
        { k: 'source', t: '来源' },
        { k: 'publish_time', t: '发布时间' }
      ],
      fields: [
        { k: 'title', t: '标题', type: 'text', required: true },
        { k: 'source', t: '来源', type: 'text' },
        { k: 'publish_time', t: '发布时间', type: 'datetime-local' },
        { k: 'cover_img', t: '封面图地址', type: 'text' },
        { k: 'summary', t: '摘要', type: 'textarea' },
        { k: 'content', t: '正文', type: 'textarea' }
      ]
    },
    gallery: {
      label: '图文内容',
      columns: [
        { k: 'id', t: 'ID' },
        { k: 'title', t: '标题' },
        { k: 'category', t: '分类' },
        { k: 'create_time', t: '创建时间' }
      ],
      fields: [
        { k: 'title', t: '标题', type: 'text', required: true },
        { k: 'category', t: '分类', type: 'text' },
        { k: 'img_url', t: '图片地址', type: 'text' },
        { k: 'description', t: '描述', type: 'textarea' },
        { k: 'create_time', t: '创建时间', type: 'datetime-local' }
      ]
    },
    poi: {
      label: '地点信息',
      columns: [
        { k: 'id', t: 'ID' },
        { k: 'name', t: '名称' },
        { k: 'category', t: '分类' },
        { k: 'address', t: '地址' },
        { k: 'rating', t: '评分' }
      ],
      fields: [
        { k: 'name', t: '名称', type: 'text', required: true },
        { k: 'address', t: '地址', type: 'text' },
        { k: 'category', t: '分类', type: 'text' },
        { k: 'lng', t: '经度', type: 'text' },
        { k: 'lat', t: '纬度', type: 'text' },
        { k: 'tel', t: '联系电话', type: 'text' },
        { k: 'rating', t: '评分', type: 'text' }
      ]
    }
  };

  /* 统一请求封装 */
  function sp_request(sp_url, sp_options) {
    sp_options = sp_options || {};
    sp_options.headers = sp_options.headers || {};
    sp_options.headers['Content-Type'] = 'application/json';
    if (sp_token) {
      sp_options.headers['Authorization'] = 'Bearer ' + sp_token;
    }
    return fetch(sp_url, sp_options).then(function (sp_res) {
      if (sp_res.status === 401) {
        sp_logout();
        throw new Error('登录已过期，请重新登录');
      }
      return sp_res.json();
    });
  }

  /* ===== 登录 ===== */
  window.sp_doLogin = function () {
    var sp_user = document.getElementById('sp_loginUser').value.trim();
    var sp_pass = document.getElementById('sp_loginPass').value;
    var sp_msg = document.getElementById('sp_loginMsg');
    sp_msg.style.color = '#ff4d4f';

    if (!sp_user || !sp_pass) {
      sp_msg.textContent = '请输入账号和密码';
      return;
    }

    fetch(sp_adminApi + '/login', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ username: sp_user, password: sp_pass })
    }).then(function (sp_r) { return sp_r.json(); })
      .then(function (sp_data) {
        console.log('/api/admin/login 返回：', sp_data);
        if (sp_data.code === 0) {
          sp_token = sp_data.data.token;
          localStorage.setItem('sp_admin_token', sp_token);
          sp_showAdmin();
        } else {
          sp_msg.textContent = sp_data.msg;
        }
      })
      .catch(function (sp_err) {
        console.error('登录请求异常：', sp_err);
        sp_msg.textContent = '请求异常，请确认后端已启动（http://localhost:8412）';
      });
  };

  window.sp_logout = function () {
    sp_token = '';
    localStorage.removeItem('sp_admin_token');
    document.getElementById('sp_adminView').style.display = 'none';
    document.getElementById('sp_loginView').style.display = 'flex';
  };

  function sp_showAdmin() {
    document.getElementById('sp_loginView').style.display = 'none';
    document.getElementById('sp_adminView').style.display = 'block';
    sp_page = 1;
    sp_keyword = '';
    document.getElementById('sp_keyword').value = '';
    sp_loadList();
  }

  /* ===== 列表 ===== */
  function sp_loadList() {
    var sp_body = document.getElementById('sp_tableBody');
    sp_body.innerHTML = '<tr><td colspan="9" class="sp_empty">加载中…</td></tr>';

    var sp_url = sp_adminApi + '/' + sp_entity + '?page=' + sp_page
      + '&pageSize=' + sp_pageSize + '&keyword=' + encodeURIComponent(sp_keyword);

    sp_request(sp_url).then(function (sp_data) {
      console.log('/api/admin/' + sp_entity + ' 返回：', sp_data);
      if (sp_data.code !== 0) {
        sp_body.innerHTML = '<tr><td colspan="9" class="sp_empty">' + sp_data.msg + '</td></tr>';
        return;
      }
      sp_total = sp_data.data.sp_total;
      sp_renderTable(sp_data.data.sp_list);
      sp_renderPager();
    }).catch(function (sp_err) {
      console.error('列表请求异常：', sp_err);
      sp_body.innerHTML = '<tr><td colspan="9" class="sp_empty">请求异常：' + sp_err.message + '</td></tr>';
    });
  }

  /* 时间格式化：把接口返回的 ISO 时间转为 YYYY-MM-DD HH:mm */
  function sp_fmtTime(sp_val) {
    if (sp_val === null || sp_val === undefined) {
      return '';
    }
    var sp_str = String(sp_val);
    if (/^\d{4}-\d{2}-\d{2}T/.test(sp_str)) {
      return sp_str.replace('T', ' ').slice(0, 16);
    }
    return sp_str;
  }

  function sp_renderTable(sp_list) {
    var sp_cfg = sp_entityCfg[sp_entity];
    var sp_head = document.getElementById('sp_tableHead');
    var sp_body = document.getElementById('sp_tableBody');

    /* 表头 */
    var sp_tr = document.createElement('tr');
    sp_cfg.columns.forEach(function (sp_col) {
      var sp_th = document.createElement('th');
      sp_th.textContent = sp_col.t;
      sp_tr.appendChild(sp_th);
    });
    var sp_thOp = document.createElement('th');
    sp_thOp.textContent = '操作';
    sp_tr.appendChild(sp_thOp);
    sp_head.innerHTML = '';
    sp_head.appendChild(sp_tr);

    /* 表体 */
    sp_body.innerHTML = '';
    if (!sp_list.length) {
      sp_body.innerHTML = '<tr><td colspan="9" class="sp_empty">暂无数据</td></tr>';
      return;
    }

    sp_list.forEach(function (sp_row) {
      var sp_trRow = document.createElement('tr');
      sp_cfg.columns.forEach(function (sp_col) {
        var sp_td = document.createElement('td');
        var sp_val = sp_row[sp_col.k];
        sp_td.textContent = sp_fmtTime(sp_val);
        sp_trRow.appendChild(sp_td);
      });

      var sp_tdOp = document.createElement('td');
      sp_tdOp.className = 'sp_op';

      var sp_edit = document.createElement('a');
      sp_edit.textContent = '编辑';
      sp_edit.onclick = function () { sp_openModal('edit', sp_row); };
      sp_tdOp.appendChild(sp_edit);

      var sp_del = document.createElement('a');
      sp_del.textContent = '删除';
      sp_del.className = 'sp_del';
      sp_del.onclick = function () { sp_deleteRow(sp_row.id); };
      sp_tdOp.appendChild(sp_del);

      sp_trRow.appendChild(sp_tdOp);
      sp_body.appendChild(sp_trRow);
    });
  }

  function sp_renderPager() {
    var sp_maxPage = Math.max(1, Math.ceil(sp_total / sp_pageSize));
    document.getElementById('sp_pageInfo').textContent =
      '共 ' + sp_total + ' 条 · 第 ' + sp_page + ' / ' + sp_maxPage + ' 页';
  }

  window.sp_search = function () {
    sp_keyword = document.getElementById('sp_keyword').value.trim();
    sp_page = 1;
    sp_loadList();
  };

  window.sp_changePage = function (sp_step) {
    var sp_maxPage = Math.max(1, Math.ceil(sp_total / sp_pageSize));
    var sp_next = sp_page + sp_step;
    if (sp_next < 1 || sp_next > sp_maxPage) {
      return;
    }
    sp_page = sp_next;
    sp_loadList();
  };

  /* ===== 新增 / 编辑弹窗 ===== */
  window.sp_openModal = function (sp_mode, sp_row) {
    sp_editing = (sp_mode === 'edit') ? sp_row : null;
    var sp_cfg = sp_entityCfg[sp_entity];
    document.getElementById('sp_modalTitle').textContent =
      (sp_mode === 'edit' ? '编辑' : '新增') + sp_cfg.label;

    var sp_form = document.getElementById('sp_modalForm');
    sp_form.innerHTML = '';

    sp_cfg.fields.forEach(function (sp_f) {
      var sp_item = document.createElement('div');
      sp_item.className = 'sp_formItem';

      var sp_label = document.createElement('label');
      sp_label.textContent = sp_f.t + (sp_f.required ? ' *' : '');
      sp_item.appendChild(sp_label);

      var sp_el;
      if (sp_f.type === 'textarea') {
        sp_el = document.createElement('textarea');
        sp_el.className = 'sp_textarea';
      } else {
        sp_el = document.createElement('input');
        sp_el.className = 'sp_input';
        sp_el.type = sp_f.type;
      }
      sp_el.id = 'sp_field_' + sp_f.k;

      /* 回填编辑值 */
      if (sp_row && sp_row[sp_f.k] !== null && sp_row[sp_f.k] !== undefined) {
        var sp_v = String(sp_row[sp_f.k]);
        if (sp_f.type === 'datetime-local') {
          sp_v = sp_v.replace(' ', 'T').slice(0, 16);
        }
        sp_el.value = sp_v;
      }

      sp_item.appendChild(sp_el);
      sp_form.appendChild(sp_item);
    });

    document.getElementById('sp_modalMask').classList.remove('sp_hide');
  };

  window.sp_closeModal = function () {
    document.getElementById('sp_modalMask').classList.add('sp_hide');
  };

  window.sp_save = function () {
    var sp_cfg = sp_entityCfg[sp_entity];
    var sp_payload = {};

    for (var sp_i = 0; sp_i < sp_cfg.fields.length; sp_i++) {
      var sp_f = sp_cfg.fields[sp_i];
      var sp_el = document.getElementById('sp_field_' + sp_f.k);
      var sp_v = sp_el.value.trim();

      if (sp_f.required && !sp_v) {
        alert('请填写：' + sp_f.t);
        return;
      }
      if (sp_f.type === 'datetime-local' && sp_v) {
        sp_v = sp_v.replace('T', ' ');
        if (sp_v.length === 16) {
          sp_v += ':00';
        }
      }
      sp_payload[sp_f.k] = sp_v;
    }

    var sp_url = sp_adminApi + '/' + sp_entity;
    var sp_method = 'POST';
    if (sp_editing) {
      sp_url += '/' + sp_editing.id;
      sp_method = 'PUT';
    }

    sp_request(sp_url, {
      method: sp_method,
      body: JSON.stringify(sp_payload)
    }).then(function (sp_data) {
      console.log('保存结果：', sp_data);
      if (sp_data.code === 0) {
        sp_closeModal();
        sp_loadList();
      } else {
        alert('保存失败：' + sp_data.msg);
      }
    }).catch(function (sp_err) {
      console.error('保存异常：', sp_err);
      alert('保存异常：' + sp_err.message);
    });
  };

  /* ===== 删除 ===== */
  function sp_deleteRow(sp_id) {
    if (!window.confirm('确定要删除这条记录吗？删除后不可恢复。')) {
      return;
    }
    sp_request(sp_adminApi + '/' + sp_entity + '/' + sp_id, { method: 'DELETE' })
      .then(function (sp_data) {
        console.log('删除结果：', sp_data);
        if (sp_data.code === 0) {
          sp_loadList();
        } else {
          alert('删除失败：' + sp_data.msg);
        }
      })
      .catch(function (sp_err) {
        console.error('删除异常：', sp_err);
        alert('删除异常：' + sp_err.message);
      });
  }

  /* ===== 选项卡切换 ===== */
  document.getElementById('sp_tabs').addEventListener('click', function (sp_e) {
    var sp_target = sp_e.target;
    if (sp_target.tagName !== 'SPAN') {
      return;
    }
    var sp_spans = this.querySelectorAll('span');
    for (var sp_i = 0; sp_i < sp_spans.length; sp_i++) {
      sp_spans[sp_i].classList.remove('sp_active');
    }
    sp_target.classList.add('sp_active');
    sp_entity = sp_target.getAttribute('data-entity');
    sp_page = 1;
    sp_keyword = '';
    document.getElementById('sp_keyword').value = '';
    sp_loadList();
  });

  /* 回车搜索 */
  document.getElementById('sp_keyword').addEventListener('keydown', function (sp_e) {
    if (sp_e.key === 'Enter') {
      window.sp_search();
    }
  });

  /* 已登录则直接进入 */
  if (sp_token) {
    sp_showAdmin();
  }
})();
