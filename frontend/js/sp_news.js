/*
  姓名：【苏鹏】 | 学号：【24002120412】 | 时间：2026-12-09 | 大模型：Trae 大模型
  功能：科技新闻列表页脚本，通过 fetch 调用 /api/news 获取数据，控制台输出返回结果并渲染列表
*/
(function () {
  'use strict';

  // 是否本机运行（本机走后端接口，线上 GitHub Pages 读取静态数据快照）
  var sp_isLocal = (window.location.protocol === 'file:') || /^(localhost|127\.0\.0\.1)$/.test(window.location.hostname);
  // 接口基地址：直接双击（file://）打开时指向本地后端，保证仍走 http://localhost:8412
  var sp_apiBase = (window.location.protocol === 'file:') ? 'http://localhost:8412' : window.location.origin;
  // 本机调用接口，线上读取静态快照
  var sp_apiUrl = sp_isLocal ? (sp_apiBase + '/api/news') : 'data/sp_news.json';

  // 顶部展示当前调用的地址
  document.getElementById('sp_newsApiUrl').textContent = 'GET ' + sp_apiUrl + (sp_isLocal ? '' : '（线上静态快照）');

  var sp_listEl = document.getElementById('sp_newsList');

  // 数字补零
  function sp_pad(sp_n) {
    return sp_n < 10 ? '0' + sp_n : '' + sp_n;
  }

  // 把后端返回的时间格式化为 YYYY-MM-DD HH:mm
  function sp_formatTime(sp_val) {
    if (!sp_val) {
      return '';
    }
    var sp_d = new Date(sp_val);
    if (isNaN(sp_d.getTime())) {
      return String(sp_val);
    }
    return sp_d.getFullYear() + '-' + sp_pad(sp_d.getMonth() + 1) + '-' + sp_pad(sp_d.getDate())
      + ' ' + sp_pad(sp_d.getHours()) + ':' + sp_pad(sp_d.getMinutes());
  }

  // 渲染单条新闻为 DOM 节点（使用 textContent 避免 XSS）
  function sp_createItem(sp_item) {
    var sp_li = document.createElement('li');
    sp_li.className = 'sp_newsItem';

    var sp_title = document.createElement('h3');
    sp_title.className = 'sp_newsTitle';
    sp_title.textContent = sp_item.title;
    sp_li.appendChild(sp_title);

    var sp_summary = document.createElement('p');
    sp_summary.className = 'sp_newsSummary';
    sp_summary.textContent = sp_item.summary;
    sp_li.appendChild(sp_summary);

    var sp_meta = document.createElement('div');
    sp_meta.className = 'sp_newsMeta';

    var sp_source = document.createElement('span');
    sp_source.className = 'sp_newsSource';
    sp_source.textContent = '来源：' + sp_item.source;
    sp_meta.appendChild(sp_source);

    var sp_time = document.createElement('span');
    sp_time.className = 'sp_newsTime';
    sp_time.textContent = sp_formatTime(sp_item.publish_time);
    sp_meta.appendChild(sp_time);

    sp_li.appendChild(sp_meta);
    return sp_li;
  }

  // 渲染整个列表
  function sp_renderNews(sp_list) {
    sp_listEl.innerHTML = '';
    if (!sp_list || sp_list.length === 0) {
      var sp_empty = document.createElement('li');
      sp_empty.className = 'sp_newsEmpty';
      sp_empty.textContent = '暂无新闻数据';
      sp_listEl.appendChild(sp_empty);
      return;
    }
    for (var i = 0; i < sp_list.length; i++) {
      sp_listEl.appendChild(sp_createItem(sp_list[i]));
    }
  }

  // 渲染错误/失败提示
  function sp_showError(sp_msg) {
    sp_listEl.innerHTML = '';
    var sp_err = document.createElement('li');
    sp_err.className = 'sp_newsEmpty';
    sp_err.textContent = sp_msg;
    sp_listEl.appendChild(sp_err);
  }

  // 前端约定：服务器返回的数据输出到浏览器控制台
  fetch(sp_apiUrl)
    .then(function (sp_res) {
      return sp_res.json();
    })
    .then(function (sp_data) {
      console.log('新闻列表接口返回：', sp_data);
      if (sp_data && sp_data.code === 0) {
        sp_renderNews(sp_data.data && sp_data.data.list);
      } else {
        console.error('接口返回失败：', sp_data);
        sp_showError('加载失败：' + (sp_data && sp_data.msg ? sp_data.msg : '未知错误'));
      }
    })
    .catch(function (sp_err) {
      console.error('新闻列表请求失败：', sp_err);
      sp_showError('请求失败：' + sp_err.message);
    });
})();
