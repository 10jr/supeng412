/*
  姓名：【苏鹏】 | 学号：【24002120412】 | 时间：2026-12-09 | 大模型：Trae 大模型
  功能：图文列表页脚本，通过 fetch 调用 /api/gallery 获取数据，控制台输出返回结果并渲染网格卡片
*/
(function () {
  'use strict';

  // 是否本机运行（本机走后端接口，线上 GitHub Pages 读取静态数据快照）
  var sp_isLocal = (window.location.protocol === 'file:') || /^(localhost|127\.0\.0\.1)$/.test(window.location.hostname);
  // 接口基地址：直接双击（file://）打开时指向本地后端，保证仍走 http://localhost:8412
  var sp_apiBase = (window.location.protocol === 'file:') ? 'http://localhost:8412' : window.location.origin;
  // 本机调用接口，线上读取静态快照
  var sp_apiUrl = sp_isLocal ? (sp_apiBase + '/api/gallery') : 'data/sp_gallery.json';

  // 顶部展示当前调用的地址
  document.getElementById('sp_galleryApiUrl').textContent = 'GET ' + sp_apiUrl + (sp_isLocal ? '' : '（线上静态快照）');

  var sp_gridEl = document.getElementById('sp_galleryGrid');

  // 渲染单条图文为 DOM 节点（使用 textContent 避免 XSS）
  function sp_createCard(sp_item) {
    var sp_card = document.createElement('div');
    sp_card.className = 'sp_galleryCard';

    // 图片容器：上图下文，图片加载失败时显示占位色块
    var sp_imgBox = document.createElement('div');
    sp_imgBox.className = 'sp_galleryImgBox';

    var sp_img = document.createElement('img');
    sp_img.className = 'sp_galleryImg';
    sp_img.alt = sp_item.title;
    // 加载失败：隐藏 img，给容器加错误态（显示占位色块，不出现破图图标）
    sp_img.onerror = function () {
      sp_img.style.display = 'none';
      sp_imgBox.classList.add('sp_galleryImgError');
    };
    sp_img.src = sp_item.img_url;
    sp_imgBox.appendChild(sp_img);
    sp_card.appendChild(sp_imgBox);

    // 下方文字：分类标签 + 标题 + 描述
    var sp_body = document.createElement('div');
    sp_body.className = 'sp_galleryBody';

    var sp_category = document.createElement('span');
    sp_category.className = 'sp_galleryCategory';
    sp_category.textContent = sp_item.category;
    sp_body.appendChild(sp_category);

    var sp_title = document.createElement('h3');
    sp_title.className = 'sp_galleryTitle';
    sp_title.textContent = sp_item.title;
    sp_body.appendChild(sp_title);

    var sp_desc = document.createElement('p');
    sp_desc.className = 'sp_galleryDesc';
    sp_desc.textContent = sp_item.description;
    sp_body.appendChild(sp_desc);

    sp_card.appendChild(sp_body);
    return sp_card;
  }

  // 渲染整个网格
  function sp_renderGallery(sp_list) {
    sp_gridEl.innerHTML = '';
    if (!sp_list || sp_list.length === 0) {
      var sp_empty = document.createElement('div');
      sp_empty.className = 'sp_galleryLoading';
      sp_empty.textContent = '暂无图文数据';
      sp_gridEl.appendChild(sp_empty);
      return;
    }
    for (var i = 0; i < sp_list.length; i++) {
      sp_gridEl.appendChild(sp_createCard(sp_list[i]));
    }
  }

  // 渲染错误/失败提示
  function sp_showError(sp_msg) {
    sp_gridEl.innerHTML = '';
    var sp_err = document.createElement('div');
    sp_err.className = 'sp_galleryLoading';
    sp_err.textContent = sp_msg;
    sp_gridEl.appendChild(sp_err);
  }

  // 线上：优先使用后台管理的演示数据（localStorage），后台新增的图文可即时看到
  if (!sp_isLocal) {
    try {
      var sp_saved = JSON.parse(localStorage.getItem('sp_offline_data') || 'null');
      if (sp_saved && sp_saved.gallery && sp_saved.gallery.length) {
        console.log('图文列表使用后台演示数据：', sp_saved.gallery);
        sp_renderGallery(sp_saved.gallery);
        return;
      }
    } catch (sp_e) {
      console.warn('演示图文数据解析失败，改用静态快照', sp_e);
    }
  }

  // 前端约定：服务器返回的数据输出到浏览器控制台
  fetch(sp_apiUrl)
    .then(function (sp_res) {
      return sp_res.json();
    })
    .then(function (sp_data) {
      console.log('图文列表接口返回：', sp_data);
      if (sp_data && sp_data.code === 0) {
        sp_renderGallery(sp_data.data && sp_data.data.list);
      } else {
        console.error('接口返回失败：', sp_data);
        sp_showError('加载失败：' + (sp_data && sp_data.msg ? sp_data.msg : '未知错误'));
      }
    })
    .catch(function (sp_err) {
      console.error('图文列表请求失败：', sp_err);
      sp_showError('请求失败：' + sp_err.message);
    });
})();
