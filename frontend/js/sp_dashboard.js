/*
  姓名：【苏鹏】 | 学号：【24002120412】 | 时间：2026-12-09 | 大模型：DeepSeek-V4.1-Flash
  功能：仪表盘逻辑，调用 /api/admin/stats 获取统计数据，使用原生 Canvas 绘制柱状图、饼图、折线图
*/
(function () {
  'use strict';

  var sp_apiBase = (window.location.protocol === 'file:') ? 'http://localhost:8412' : window.location.origin;
  var sp_token = localStorage.getItem('sp_admin_token') || '';
  /* 线上（GitHub Pages）无后端：改为读取静态快照并本地计算统计 */
  var sp_isOffline = !((window.location.protocol === 'file:') || /^(localhost|127\.0\.0\.1)$/.test(window.location.hostname));

  if (!sp_token && !sp_isOffline) {
    window.location.href = 'admin.html';
    return;
  }

  var sp_statsData = null;

  /* 高清屏适配 */
  function sp_prepare(sp_canvas) {
    var sp_dpr = window.devicePixelRatio || 1;
    var sp_w = sp_canvas.clientWidth;
    var sp_h = sp_canvas.clientHeight;
    sp_canvas.width = sp_w * sp_dpr;
    sp_canvas.height = sp_h * sp_dpr;
    var sp_ctx = sp_canvas.getContext('2d');
    sp_ctx.setTransform(sp_dpr, 0, 0, sp_dpr, 0, 0);
    sp_ctx.clearRect(0, 0, sp_w, sp_h);
    return { ctx: sp_ctx, w: sp_w, h: sp_h };
  }

  /* ===== 柱状图 ===== */
  function sp_drawBar(sp_canvas, sp_data) {
    var sp_p = sp_prepare(sp_canvas);
    var sp_ctx = sp_p.ctx;
    var sp_padL = 34, sp_padR = 12, sp_padT = 18, sp_padB = 26;
    var sp_w = sp_p.w - sp_padL - sp_padR;
    var sp_h = sp_p.h - sp_padT - sp_padB;

    var sp_max = 1;
    sp_data.forEach(function (sp_d) { sp_max = Math.max(sp_max, sp_d.sp_value); });
    sp_max = Math.ceil(sp_max * 1.2);

    /* 网格线与 Y 轴刻度 */
    sp_ctx.strokeStyle = '#eef1f6';
    sp_ctx.fillStyle = '#9aa3b2';
    sp_ctx.font = '11px sans-serif';
    sp_ctx.textAlign = 'right';
    for (var sp_g = 0; sp_g <= 4; sp_g++) {
      var sp_y = sp_padT + sp_h - (sp_h / 4) * sp_g;
      sp_ctx.beginPath();
      sp_ctx.moveTo(sp_padL, sp_y);
      sp_ctx.lineTo(sp_padL + sp_w, sp_y);
      sp_ctx.stroke();
      sp_ctx.fillText(String(Math.round(sp_max / 4 * sp_g)), sp_padL - 6, sp_y + 4);
    }

    var sp_n = sp_data.length || 1;
    var sp_step = sp_w / sp_n;
    var sp_barW = Math.min(34, sp_step * 0.5);

    sp_data.forEach(function (sp_d, sp_i) {
      var sp_x = sp_padL + sp_step * sp_i + (sp_step - sp_barW) / 2;
      var sp_barH = (sp_d.sp_value / sp_max) * sp_h;
      var sp_yTop = sp_padT + sp_h - sp_barH;

      var sp_grad = sp_ctx.createLinearGradient(0, sp_yTop, 0, sp_padT + sp_h);
      sp_grad.addColorStop(0, '#2b6cff');
      sp_grad.addColorStop(1, '#8cb6ff');
      sp_ctx.fillStyle = sp_grad;
      sp_ctx.beginPath();
      sp_ctx.roundRect(sp_x, sp_yTop, sp_barW, sp_barH, [6, 6, 0, 0]);
      sp_ctx.fill();

      /* 数值 */
      sp_ctx.fillStyle = '#2b6cff';
      sp_ctx.font = 'bold 11px sans-serif';
      sp_ctx.textAlign = 'center';
      sp_ctx.fillText(String(sp_d.sp_value), sp_x + sp_barW / 2, sp_yTop - 5);

      /* 分类名 */
      sp_ctx.fillStyle = '#666';
      sp_ctx.font = '11px sans-serif';
      sp_ctx.fillText(sp_d.sp_name, sp_x + sp_barW / 2, sp_padT + sp_h + 16);
    });
  }

  /* ===== 饼图 ===== */
  function sp_drawPie(sp_canvas, sp_data) {
    var sp_p = sp_prepare(sp_canvas);
    var sp_ctx = sp_p.ctx;
    var sp_colors = ['#2b6cff', '#36c98e', '#ffa940', '#ff6b81', '#9254de'];
    var sp_total = 0;
    sp_data.forEach(function (sp_d) { sp_total += sp_d.sp_value; });
    if (!sp_total) { sp_total = 1; }

    var sp_cx = Math.min(sp_p.w * 0.34, 130);
    var sp_cy = sp_p.h / 2;
    var sp_r = Math.min(sp_cx - 18, sp_p.h / 2 - 22);

    var sp_start = -Math.PI / 2;
    sp_data.forEach(function (sp_d, sp_i) {
      var sp_angle = (sp_d.sp_value / sp_total) * Math.PI * 2;
      sp_ctx.beginPath();
      sp_ctx.moveTo(sp_cx, sp_cy);
      sp_ctx.arc(sp_cx, sp_cy, sp_r, sp_start, sp_start + sp_angle);
      sp_ctx.closePath();
      sp_ctx.fillStyle = sp_colors[sp_i % sp_colors.length];
      sp_ctx.fill();
      sp_ctx.strokeStyle = '#fff';
      sp_ctx.lineWidth = 2;
      sp_ctx.stroke();
      sp_start += sp_angle;
    });

    /* 图例 */
    var sp_lx = sp_cx + sp_r + 18;
    var sp_ly = sp_cy - (sp_data.length * 22) / 2 + 6;
    sp_data.forEach(function (sp_d, sp_i) {
      var sp_y = sp_ly + sp_i * 22;
      sp_ctx.fillStyle = sp_colors[sp_i % sp_colors.length];
      sp_ctx.beginPath();
      sp_ctx.roundRect(sp_lx, sp_y - 8, 10, 10, 2);
      sp_ctx.fill();

      var sp_percent = Math.round((sp_d.sp_value / sp_total) * 100);
      sp_ctx.fillStyle = '#555';
      sp_ctx.font = '12px sans-serif';
      sp_ctx.textAlign = 'left';
      sp_ctx.fillText(sp_d.sp_name + ' ' + sp_d.sp_value + '（' + sp_percent + '%）', sp_lx + 16, sp_y + 1);
    });
  }

  /* ===== 折线图 ===== */
  function sp_drawLine(sp_canvas, sp_data) {
    var sp_p = sp_prepare(sp_canvas);
    var sp_ctx = sp_p.ctx;
    var sp_padL = 34, sp_padR = 16, sp_padT = 18, sp_padB = 28;
    var sp_w = sp_p.w - sp_padL - sp_padR;
    var sp_h = sp_p.h - sp_padT - sp_padB;

    var sp_max = 1;
    sp_data.forEach(function (sp_d) { sp_max = Math.max(sp_max, sp_d.sp_value); });
    sp_max = Math.ceil(sp_max * 1.2);

    /* 网格 */
    sp_ctx.strokeStyle = '#eef1f6';
    sp_ctx.fillStyle = '#9aa3b2';
    sp_ctx.font = '11px sans-serif';
    sp_ctx.textAlign = 'right';
    for (var sp_g = 0; sp_g <= 4; sp_g++) {
      var sp_gy = sp_padT + sp_h - (sp_h / 4) * sp_g;
      sp_ctx.beginPath();
      sp_ctx.moveTo(sp_padL, sp_gy);
      sp_ctx.lineTo(sp_padL + sp_w, sp_gy);
      sp_ctx.stroke();
      sp_ctx.fillText(String(Math.round(sp_max / 4 * sp_g)), sp_padL - 6, sp_gy + 4);
    }

    var sp_n = sp_data.length;
    var sp_points = sp_data.map(function (sp_d, sp_i) {
      var sp_x = sp_padL + (sp_n === 1 ? sp_w / 2 : (sp_w / (sp_n - 1)) * sp_i);
      var sp_y = sp_padT + sp_h - (sp_d.sp_value / sp_max) * sp_h;
      return { x: sp_x, y: sp_y, d: sp_d };
    });

    /* 面积填充 */
    var sp_area = sp_ctx.createLinearGradient(0, sp_padT, 0, sp_padT + sp_h);
    sp_area.addColorStop(0, 'rgba(43,108,255,0.28)');
    sp_area.addColorStop(1, 'rgba(43,108,255,0.02)');
    sp_ctx.beginPath();
    sp_ctx.moveTo(sp_points[0].x, sp_padT + sp_h);
    sp_points.forEach(function (sp_pt) { sp_ctx.lineTo(sp_pt.x, sp_pt.y); });
    sp_ctx.lineTo(sp_points[sp_points.length - 1].x, sp_padT + sp_h);
    sp_ctx.closePath();
    sp_ctx.fillStyle = sp_area;
    sp_ctx.fill();

    /* 折线 */
    sp_ctx.beginPath();
    sp_points.forEach(function (sp_pt, sp_i) {
      if (sp_i === 0) { sp_ctx.moveTo(sp_pt.x, sp_pt.y); } else { sp_ctx.lineTo(sp_pt.x, sp_pt.y); }
    });
    sp_ctx.strokeStyle = '#2b6cff';
    sp_ctx.lineWidth = 2.5;
    sp_ctx.lineJoin = 'round';
    sp_ctx.stroke();

    /* 数据点与标签 */
    sp_points.forEach(function (sp_pt) {
      sp_ctx.beginPath();
      sp_ctx.arc(sp_pt.x, sp_pt.y, 4, 0, Math.PI * 2);
      sp_ctx.fillStyle = '#fff';
      sp_ctx.fill();
      sp_ctx.strokeStyle = '#2b6cff';
      sp_ctx.lineWidth = 2;
      sp_ctx.stroke();

      sp_ctx.fillStyle = '#2b6cff';
      sp_ctx.font = 'bold 11px sans-serif';
      sp_ctx.textAlign = 'center';
      sp_ctx.fillText(String(sp_pt.d.sp_value), sp_pt.x, sp_pt.y - 10);

      sp_ctx.fillStyle = '#888';
      sp_ctx.font = '10px sans-serif';
      sp_ctx.fillText(sp_pt.d.sp_name.slice(5), sp_pt.x, sp_padT + sp_h + 18);
    });
  }

  /* ===== 渲染全部图表 ===== */
  function sp_renderAll() {
    if (!sp_statsData) { return; }
    sp_drawBar(document.getElementById('sp_barChart'), sp_statsData.sp_poiCategory);
    sp_drawPie(document.getElementById('sp_pieChart'), sp_statsData.sp_typeRatio);
    sp_drawLine(document.getElementById('sp_lineChart'), sp_statsData.sp_recent7Days);
  }

  /* ===== 数字卡片 + 图表渲染 ===== */
  function sp_applyStats(sp_s) {
    sp_statsData = sp_s;
    document.getElementById('sp_cardNews').innerHTML = sp_s.sp_cards.sp_newsTotal + '<small>条</small>';
    document.getElementById('sp_cardGallery').innerHTML = sp_s.sp_cards.sp_galleryTotal + '<small>条</small>';
    document.getElementById('sp_cardPoi').innerHTML = sp_s.sp_cards.sp_poiTotal + '<small>个</small>';
    document.getElementById('sp_cardCate').innerHTML = sp_s.sp_cards.sp_categoryTotal + '<small>类</small>';
    sp_renderAll();
  }

  /* ===== 线上静态快照：本地计算统计 ===== */
  function sp_buildStats(sp_news, sp_gallery, sp_poi) {
    var sp_pad = function (sp_n) { return sp_n < 10 ? '0' + sp_n : '' + sp_n; };

    var sp_groups = {};
    sp_poi.forEach(function (sp_p) {
      var sp_c = sp_p.category || '未分类';
      sp_groups[sp_c] = (sp_groups[sp_c] || 0) + 1;
    });
    var sp_poiCategory = Object.keys(sp_groups).map(function (sp_k) {
      return { sp_name: sp_k, sp_value: sp_groups[sp_k] };
    });

    var sp_days = [];
    for (var sp_i = 6; sp_i >= 0; sp_i--) {
      var sp_d = new Date();
      sp_d.setDate(sp_d.getDate() - sp_i);
      sp_days.push({
        sp_key: sp_d.getFullYear() + '-' + sp_pad(sp_d.getMonth() + 1) + '-' + sp_pad(sp_d.getDate()),
        sp_name: sp_pad(sp_d.getMonth() + 1) + '-' + sp_pad(sp_d.getDate()),
        sp_value: 0
      });
    }
    var sp_addDay = function (sp_time) {
      var sp_t = new Date(sp_time);
      if (isNaN(sp_t.getTime())) { return; }
      var sp_key = sp_t.getFullYear() + '-' + sp_pad(sp_t.getMonth() + 1) + '-' + sp_pad(sp_t.getDate());
      sp_days.forEach(function (sp_day) { if (sp_day.sp_key === sp_key) { sp_day.sp_value++; } });
    };
    sp_news.forEach(function (sp_n) { sp_addDay(sp_n.publish_time); });
    sp_gallery.forEach(function (sp_g) { sp_addDay(sp_g.create_time); });

    var sp_cateSet = {};
    sp_gallery.concat(sp_poi).forEach(function (sp_r) {
      if (sp_r.category) { sp_cateSet[sp_r.category] = 1; }
    });

    return {
      sp_cards: {
        sp_newsTotal: sp_news.length,
        sp_galleryTotal: sp_gallery.length,
        sp_poiTotal: sp_poi.length,
        sp_categoryTotal: Object.keys(sp_cateSet).length
      },
      sp_poiCategory: sp_poiCategory,
      sp_typeRatio: [
        { sp_name: '科技新闻', sp_value: sp_news.length },
        { sp_name: '图文内容', sp_value: sp_gallery.length },
        { sp_name: '地点信息', sp_value: sp_poi.length }
      ],
      sp_recent7Days: sp_days
    };
  }

  /* ===== 加载统计数据 ===== */
  function sp_loadStats() {
    if (sp_isOffline) {
      Promise.all([
        fetch('data/sp_news.json').then(function (sp_r) { return sp_r.json(); }),
        fetch('data/sp_gallery.json').then(function (sp_r) { return sp_r.json(); }),
        fetch('data/sp_poi.json').then(function (sp_r) { return sp_r.json(); })
      ]).then(function (sp_all) {
        var sp_s = sp_buildStats(
          (sp_all[0].data && sp_all[0].data.list) || [],
          (sp_all[1].data && sp_all[1].data.list) || [],
          (sp_all[2].data && sp_all[2].data.list) || []
        );
        console.log('线上静态统计：', sp_s);
        sp_applyStats(sp_s);
      }).catch(function (sp_err) {
        console.error('静态统计失败：', sp_err);
      });
      return;
    }

    fetch(sp_apiBase + '/api/admin/stats', {
      headers: { 'Authorization': 'Bearer ' + sp_token }
    }).then(function (sp_r) {
      if (sp_r.status === 401) {
        localStorage.removeItem('sp_admin_token');
        window.location.href = 'admin.html';
        return null;
      }
      return sp_r.json();
    }).then(function (sp_data) {
      if (!sp_data) { return; }
      console.log('/api/admin/stats 返回：', sp_data);
      if (sp_data.code !== 0) {
        console.error('统计接口失败：', sp_data.msg);
        return;
      }
      sp_applyStats(sp_data.data);
    }).catch(function (sp_err) {
      console.error('统计数据请求异常：', sp_err);
    });
  }

  window.addEventListener('resize', function () {
    sp_renderAll();
  });

  sp_loadStats();
})();
