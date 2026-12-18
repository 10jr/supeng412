/*
  姓名：【苏鹏】 | 学号：【24002120412】 | 时间：2026-12-09 | 大模型：DeepSeek-V4.1-Flash
  功能：后台管理页逻辑，调用 /api/admin 完成登录、三实体列表查询/搜索/分页、新增、编辑、删除
*/
(function () {
  'use strict';

  /* 接口基地址：兼容 file:// 直接打开 */
  var sp_apiBase = (window.location.protocol === 'file:') ? 'http://localhost:8412' : window.location.origin;
  var sp_adminApi = sp_apiBase + '/api/admin';

  /* 线上（GitHub Pages）演示模式：没有后端，数据取自静态快照，增删改只写入本机浏览器 */
  var sp_isOffline = !((window.location.protocol === 'file:') || /^(localhost|127\.0\.0\.1)$/.test(window.location.hostname));

  /* 线上演示数据：{ user: [], gallery: [], poi: [] }，首次从静态快照加载，之后保存在 localStorage */
  var sp_offlineStore = null;
  var sp_offlineKey = 'sp_offline_data';

  function sp_saveOfflineStore() {
    try {
      localStorage.setItem(sp_offlineKey, JSON.stringify(sp_offlineStore));
    } catch (sp_err) {
      console.error('本地演示数据写入失败：', sp_err);
    }
  }

  function sp_loadOfflineStore() {
    if (sp_offlineStore) {
      return Promise.resolve(sp_offlineStore);
    }
    var sp_saved = null;
    try {
      sp_saved = JSON.parse(localStorage.getItem(sp_offlineKey) || 'null');
    } catch (sp_err) {
      sp_saved = null;
    }
    if (sp_saved && sp_saved.user && sp_saved.gallery && sp_saved.poi) {
      sp_offlineStore = sp_saved;
      return Promise.resolve(sp_offlineStore);
    }
    return Promise.all(['user', 'gallery', 'poi'].map(function (sp_k) {
      return fetch('data/sp_' + sp_k + '.json')
        .then(function (sp_r) { return sp_r.json(); })
        .then(function (sp_d) { return (sp_d.data && sp_d.data.list) || []; });
    })).then(function (sp_res) {
      sp_offlineStore = { user: sp_res[0], gallery: sp_res[1], poi: sp_res[2] };
      sp_saveOfflineStore();
      return sp_offlineStore;
    });
  }

  var sp_token = localStorage.getItem('sp_admin_token') || '';
  var sp_entity = 'user';
  var sp_page = 1;
  var sp_pageSize = 8;
  var sp_keyword = '';
  var sp_total = 0;
  var sp_editing = null; /* 当前编辑的记录，null 表示新增 */

  /* 三个实体的表格列与表单字段配置 */
  var sp_entityCfg = {
    user: {
      label: '用户信息',
      columns: [
        { k: 'id', t: 'ID' },
        { k: 'username', t: '账号' },
        { k: 'nickname', t: '昵称' },
        { k: 'phone', t: '手机号' },
        { k: 'status', t: '状态' },
        { k: 'create_time', t: '注册时间' }
      ],
      fields: [
        { k: 'username', t: '账号', type: 'text', required: true },
        { k: 'nickname', t: '昵称', type: 'text' },
        { k: 'phone', t: '手机号', type: 'text' },
        { k: 'avatar', t: '头像地址', type: 'text' },
        { k: 'status', t: '状态（1 正常 / 0 禁用）', type: 'number' },
        { k: 'create_time', t: '注册时间', type: 'datetime-local' }
      ]
    },
    gallery: {
      label: '图文内容',
      columns: [
        { k: 'id', t: 'ID' },
        { k: 'title', t: '标题' },
        { k: 'description', t: '描述' },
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
        sp_msg.textContent = /^(localhost|127\.0\.0\.1)$/.test(location.hostname)
          ? '请求异常，请确认后端已启动（http://localhost:8412）'
          : '当前为线上静态演示版：后台管理需在本地运行后端（http://localhost:8412）';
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

    /* 线上演示模式：读取本地演示数据（首次来自静态快照），在前端完成搜索与分页 */
    if (sp_isOffline) {
      sp_loadOfflineStore().then(function (sp_store) {
        var sp_all = sp_store[sp_entity].slice();
        if (sp_keyword) {
          var sp_k = sp_keyword.toLowerCase();
          sp_all = sp_all.filter(function (sp_row) {
            return ['username', 'nickname', 'phone', 'title', 'name', 'summary', 'source', 'category', 'description', 'address'].some(function (sp_f) {
              return String(sp_row[sp_f] || '').toLowerCase().indexOf(sp_k) !== -1;
            });
          });
        }
        sp_total = sp_all.length;
        var sp_start = (sp_page - 1) * sp_pageSize;
        sp_renderTable(sp_all.slice(sp_start, sp_start + sp_pageSize));
        sp_renderPager();
      }).catch(function (sp_err) {
        console.error('演示数据读取失败：', sp_err);
        sp_body.innerHTML = '<tr><td colspan="9" class="sp_empty">读取演示数据失败：' + sp_err.message + '</td></tr>';
      });
      return;
    }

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
      /* 接口返回的是 UTC 的 ISO 时间，转成本地时间显示 */
      var sp_date = new Date(sp_str);
      if (/Z$|[+-]\d{2}:?\d{2}$/.test(sp_str) && !isNaN(sp_date.getTime())) {
        var sp_pad = function (sp_n) { return (sp_n < 10 ? '0' : '') + sp_n; };
        return sp_date.getFullYear() + '-' + sp_pad(sp_date.getMonth() + 1) + '-' + sp_pad(sp_date.getDate())
          + ' ' + sp_pad(sp_date.getHours()) + ':' + sp_pad(sp_date.getMinutes());
      }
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

      var sp_view = document.createElement('a');
      sp_view.textContent = '详情';
      sp_view.className = 'sp_view';
      sp_view.onclick = function () { sp_openDetail(sp_row); };
      sp_tdOp.appendChild(sp_view);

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

    /* 线上演示模式：直接改写本机浏览器中的演示数据 */
    if (sp_isOffline) {
      sp_loadOfflineStore().then(function (sp_store) {
        var sp_arr = sp_store[sp_entity];
        if (sp_editing) {
          sp_payload.id = sp_editing.id;
          for (var sp_j = 0; sp_j < sp_arr.length; sp_j++) {
            if (sp_arr[sp_j].id === sp_editing.id) {
              sp_arr[sp_j] = sp_payload;
              break;
            }
          }
        } else {
          var sp_maxId = 0;
          sp_arr.forEach(function (sp_it) {
            sp_maxId = Math.max(sp_maxId, Number(sp_it.id) || 0);
          });
          sp_payload.id = sp_maxId + 1;
          sp_arr.unshift(sp_payload);
        }
        sp_saveOfflineStore();
        console.log('演示数据已保存（本机浏览器）：', sp_entity, sp_payload);
        sp_closeModal();
        sp_page = 1;
        sp_loadList();
      });
      return;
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
    if (sp_isOffline) {
      if (!window.confirm('确定要删除这条记录吗？（演示数据保存在本机浏览器，删除后可在浏览器中清除缓存恢复初始快照）')) {
        return;
      }
      sp_loadOfflineStore().then(function (sp_store) {
        sp_store[sp_entity] = sp_store[sp_entity].filter(function (sp_it) {
          return sp_it.id !== sp_id;
        });
        sp_saveOfflineStore();
        console.log('演示数据已删除（本机浏览器）：', sp_entity, sp_id);
        sp_loadList();
      });
      return;
    }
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

  /* ===== 详情查看 ===== */
  var sp_detailRow = null;

  function sp_addEl(sp_parent, sp_tag, sp_cls, sp_text) {
    var sp_el = document.createElement(sp_tag);
    if (sp_cls) {
      sp_el.className = sp_cls;
    }
    if (sp_text !== undefined && sp_text !== null) {
      sp_el.textContent = sp_text;
    }
    sp_parent.appendChild(sp_el);
    return sp_el;
  }

  /* 封面图：加载失败时隐藏，不显示破图 */
  function sp_addCover(sp_parent, sp_src) {
    if (!sp_src) {
      return;
    }
    var sp_img = document.createElement('img');
    sp_img.className = 'sp_detailCover';
    sp_img.src = sp_src;
    sp_img.alt = '封面图';
    sp_img.onerror = function () { sp_img.style.display = 'none'; };
    sp_parent.appendChild(sp_img);
  }

  function sp_addChips(sp_parent, sp_items) {
    var sp_wrap = sp_addEl(sp_parent, 'div', 'sp_chips');
    sp_items.forEach(function (sp_item) {
      if (sp_item) {
        sp_addEl(sp_wrap, 'span', 'sp_chip', sp_item);
      }
    });
  }

  /* 长文本按换行拆成段落，段落过多时只保留前 6 段 */
  function sp_addParagraphs(sp_parent, sp_text) {
    var sp_box = sp_addEl(sp_parent, 'div', 'sp_detailText');
    var sp_lines = String(sp_text || '').split(/\n+/).filter(function (sp_l) {
      return sp_l.trim() !== '';
    });
    if (!sp_lines.length) {
      sp_addEl(sp_box, 'p', 'sp_detailEmpty', '暂无更多内容');
      return;
    }
    sp_lines.slice(0, 6).forEach(function (sp_l) {
      sp_addEl(sp_box, 'p', '', sp_l.trim());
    });
  }

  function sp_starText(sp_rating) {
    var sp_n = Math.max(0, Math.min(5, Math.round(Number(sp_rating) || 0)));
    var sp_full = '★★★★★'.slice(0, sp_n);
    var sp_empty = '☆☆☆☆☆'.slice(0, 5 - sp_n);
    return sp_full + sp_empty;
  }

  window.sp_openDetail = function (sp_row) {
    sp_detailRow = sp_row;
    var sp_cfg = sp_entityCfg[sp_entity];
    var sp_box = document.getElementById('sp_detailBox');
    document.getElementById('sp_detailModalTitle').textContent = sp_cfg.label + ' 详情';
    sp_box.innerHTML = '';

    if (sp_entity === 'user') {
      sp_addEl(sp_box, 'div', 'sp_detailName', sp_row.nickname || sp_row.username || '未命名用户');
      sp_addChips(sp_box, ['账号：' + (sp_row.username || '-'), '手机号：' + (sp_row.phone || '未填写'),
        '状态：' + (Number(sp_row.status) === 1 ? '正常' : '已禁用'),
        '注册：' + sp_fmtTime(sp_row.create_time), '#' + sp_row.id]);
      sp_addEl(sp_box, 'div', 'sp_addrLine', '头像：' + (sp_row.avatar || '未设置'));
      sp_addParagraphs(sp_box, '状态为“正常”表示该账号可正常使用，状态为“已禁用”表示账号被锁定；可在列表中编辑昵称、手机号与状态，或删除该账号。');
    } else if (sp_entity === 'gallery') {
      sp_addCover(sp_box, sp_row.img_url);
      sp_addEl(sp_box, 'div', 'sp_detailName', sp_row.title);
      sp_addChips(sp_box, ['分类：' + (sp_row.category || '未分类'), '创建：' + sp_fmtTime(sp_row.create_time), '#' + sp_row.id]);
      sp_addParagraphs(sp_box, sp_row.description);
    } else {
      sp_addEl(sp_box, 'div', 'sp_detailName', sp_row.name);
      var sp_starRow = sp_addEl(sp_box, 'div', 'sp_starRow');
      sp_addEl(sp_starRow, 'span', 'sp_starBig', sp_starText(sp_row.rating));
      sp_addEl(sp_starRow, 'span', 'sp_starNum', (sp_row.rating || '-') + ' 分');
      sp_addChips(sp_box, ['分类：' + (sp_row.category || '未分类'), '电话：' + (sp_row.tel || '暂无'), '坐标：' + (sp_row.lng || '-') + ', ' + (sp_row.lat || '-'), '#' + sp_row.id]);
      sp_addEl(sp_box, 'div', 'sp_addrLine', '地址：' + (sp_row.address || '未填写'));
      if (sp_row.lng && sp_row.lat) {
        var sp_link = sp_addEl(sp_box, 'a', 'sp_mapLink', '在高德地图中查看该位置 →');
        sp_link.href = 'https://uri.amap.com/marker?position=' + sp_row.lng + ',' + sp_row.lat
          + '&name=' + encodeURIComponent(sp_row.name || '地点');
        sp_link.target = '_blank';
      }
    }

    console.log('[后台详情] ' + sp_entity, sp_row);
    document.getElementById('sp_detailMask').classList.remove('sp_hide');
  };

  window.sp_closeDetail = function () {
    document.getElementById('sp_detailMask').classList.add('sp_hide');
  };

  window.sp_editFromDetail = function () {
    var sp_row = sp_detailRow;
    sp_closeDetail();
    if (sp_row) {
      sp_openModal('edit', sp_row);
    }
  };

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

  /* 线上只读演示：跳过登录，直接进入并提示 */
  if (sp_isOffline) {
    document.getElementById('sp_loginView').style.display = 'none';
    var sp_view = document.getElementById('sp_adminView');
    sp_view.style.display = 'block';
    var sp_tip = document.createElement('div');
    sp_tip.style.cssText = 'background:#fff7e6;border:1px solid #ffd591;color:#a86b00;font-size:12.5px;'
      + 'padding:9px 12px;border-radius:8px;margin-bottom:12px;line-height:1.7;';
    sp_tip.textContent = '演示模式：数据来自静态快照，新增、编辑、删除会保存在本机浏览器（localStorage），不影响服务器数据库；清除浏览器数据后恢复初始快照。';
    sp_view.insertBefore(sp_tip, sp_view.firstChild);
    sp_loadList();
  } else if (sp_token) {
    sp_showAdmin();
  }
})();
