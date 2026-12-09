/*
  姓名：【苏鹏】 | 学号：【24002120412】 | 时间：2026-12-09 | 大模型：DeepSeek-V4.1-Flash
  功能：高德地图 Key 配置与 JS API 动态加载（供各页面复用的公共脚本）
*/

/* 高德开放平台 Key 配置 */
window.SP_CONFIG = {
  /* Web端（JS API）Key：用于页面地图渲染 */
  sp_amapJsKey: '54e9c0328153453d65e2acc2e68d8393',
  /* 安全密钥 jscode：JS API 2.0 必需 */
  sp_amapJsCode: '19e39ebe892f8ce6bc99ab6104baa251',
  /* 后端服务地址：兼容 file:// 直接打开的情况 */
  sp_apiBase: (window.location.protocol === 'file:') ? 'http://localhost:8412' : window.location.origin
};

/* JS API 2.0 要求：安全密钥必须在加载脚本前设置 */
window._AMapSecurityConfig = {
  securityJsCode: window.SP_CONFIG.sp_amapJsCode
};

/* 待执行回调队列 */
var sp_amapCallbacks = [];

/**
 * 注册地图初始化回调
 * AMap 已加载则立即执行，否则排队等脚本加载完成后执行
 */
window.sp_onAMapReady = function (sp_callback) {
  if (window.AMap) {
    sp_callback(window.AMap);
    return;
  }
  sp_amapCallbacks.push(sp_callback);
};

/* 动态加载高德 JS API 2.0 */
(function () {
  var sp_script = document.createElement('script');
  sp_script.src = 'https://webapi.amap.com/maps?v=2.0&key=' + window.SP_CONFIG.sp_amapJsKey
    + '&plugin=AMap.Geolocation,AMap.PlaceSearch,AMap.Driving,AMap.Walking,AMap.Transfer';
  sp_script.onload = function () {
    console.log('高德地图 JS API 加载成功');
    var sp_list = sp_amapCallbacks;
    sp_amapCallbacks = [];
    sp_list.forEach(function (sp_cb) {
      try {
        sp_cb(window.AMap);
      } catch (sp_err) {
        console.error('地图初始化失败：', sp_err);
      }
    });
  };
  sp_script.onerror = function () {
    console.error('高德地图 JS API 加载失败，请检查网络或 Key 是否有效');
  };
  document.head.appendChild(sp_script);
})();
