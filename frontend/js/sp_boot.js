/*
  姓名：【苏鹏】 | 学号：【24002120412】 | 时间：2026-12-09 | 大模型：DeepSeek-V4.1-Flash
  功能：双击（file://）打开页面时，自动跳转到 http://localhost:8412 规范地址；
        后端未启动时给出启动提示，避免出现无法访问的错误页
*/
(function () {
  'use strict';

  /* 只处理 file:// 直接打开的情况，正常 http 访问不干预 */
  if (window.location.protocol !== 'file:') {
    return;
  }

  var sp_page = window.location.pathname.split('/').pop() || 'index.html';
  var sp_target = 'http://localhost:8412/' + sp_page + window.location.search + window.location.hash;

  /* 后端未启动时的提示页 */
  function sp_showTip() {
    document.documentElement.innerHTML = '<body style="margin:0;font-family:-apple-system,Microsoft YaHei,sans-serif;'
      + 'background:#f5f7fa;display:flex;align-items:center;justify-content:center;height:100vh;">'
      + '<div style="text-align:center;padding:30px 34px;background:#fff;border-radius:12px;'
      + 'box-shadow:0 4px 20px rgba(0,0,0,.08);"><div style="font-size:36px;">⚠️</div>'
      + '<h2 style="font-size:16px;color:#333;margin:12px 0;">后端服务未启动</h2>'
      + '<p style="font-size:13px;color:#666;line-height:1.9;margin:0;">请先双击项目根目录的 <b>start-backend.bat</b><br>'
      + '启动后重新打开本页面，会自动跳转到<br><b>' + sp_target + '</b></p></div></body>';
  }

  /* 用健康检查确认后端可用后再跳转 */
  var sp_xhr = new XMLHttpRequest();
  sp_xhr.open('GET', 'http://localhost:8412/api/health', true);
  sp_xhr.timeout = 3000;
  sp_xhr.onload = function () {
    if (sp_xhr.status === 200) {
      window.location.replace(sp_target);
    } else {
      sp_showTip();
    }
  };
  sp_xhr.onerror = sp_showTip;
  sp_xhr.ontimeout = sp_showTip;
  sp_xhr.send();
})();
