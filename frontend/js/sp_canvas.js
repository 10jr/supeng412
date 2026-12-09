/*
  姓名：【苏鹏】 | 学号：【24002120412】 | 时间：2026-12-09 | 大模型：Trae 大模型
  功能：首页 canvas 粒子网络背景动画，粒子漂浮并在靠近时连线，鼠标产生引力交互
*/
(function () {
  // 初始化 canvas 动画的主入口
  function sp_initCanvas() {
    var sp_canvas = document.getElementById('sp_bgCanvas');
    if (!sp_canvas) {
      return;
    }
    var sp_ctx = sp_canvas.getContext('2d');
    var sp_particles = [];
    var sp_mouse = { x: null, y: null };
    var sp_count = 90;          // 粒子数量
    var sp_linkDist = 130;      // 连线判定距离
    var sp_mouseDist = 160;     // 鼠标交互距离

    // 调整 canvas 尺寸为窗口大小，保证高分屏清晰
    function sp_resize() {
      sp_canvas.width = window.innerWidth;
      sp_canvas.height = window.innerHeight;
    }

    // 生成随机粒子，位置与速度均随机
    function sp_createParticles() {
      sp_particles = [];
      for (var i = 0; i < sp_count; i++) {
        sp_particles.push({
          x: Math.random() * sp_canvas.width,
          y: Math.random() * sp_canvas.height,
          vx: (Math.random() - 0.5) * 0.6,
          vy: (Math.random() - 0.5) * 0.6,
          r: Math.random() * 2 + 1
        });
      }
    }

    // 绘制每一帧：更新位置、绘制粒子与连线
    function sp_draw() {
      sp_ctx.clearRect(0, 0, sp_canvas.width, sp_canvas.height);

      // 更新粒子位置并绘制粒子点
      for (var i = 0; i < sp_particles.length; i++) {
        var p = sp_particles[i];
        p.x += p.vx;
        p.y += p.vy;

        // 边界反弹
        if (p.x < 0 || p.x > sp_canvas.width) { p.vx *= -1; }
        if (p.y < 0 || p.y > sp_canvas.height) { p.vy *= -1; }

        // 鼠标引力：靠近鼠标时轻微吸引
        if (sp_mouse.x !== null) {
          var dx = sp_mouse.x - p.x;
          var dy = sp_mouse.y - p.y;
          var dist = Math.sqrt(dx * dx + dy * dy);
          if (dist < sp_mouseDist) {
            p.x += dx * 0.012;
            p.y += dy * 0.012;
          }
        }

        sp_ctx.beginPath();
        sp_ctx.arc(p.x, p.y, p.r, 0, Math.PI * 2);
        sp_ctx.fillStyle = 'rgba(161, 140, 209, 0.85)';
        sp_ctx.fill();
      }

      // 绘制粒子之间的连线
      for (var a = 0; a < sp_particles.length; a++) {
        for (var b = a + 1; b < sp_particles.length; b++) {
          var p1 = sp_particles[a];
          var p2 = sp_particles[b];
          var ddx = p1.x - p2.x;
          var ddy = p1.y - p2.y;
          var d = Math.sqrt(ddx * ddx + ddy * ddy);
          if (d < sp_linkDist) {
            sp_ctx.beginPath();
            sp_ctx.moveTo(p1.x, p1.y);
            sp_ctx.lineTo(p2.x, p2.y);
            // 距离越近线条越不透明
            sp_ctx.strokeStyle = 'rgba(143, 211, 244,' + (1 - d / sp_linkDist) * 0.35 + ')';
            sp_ctx.lineWidth = 1;
            sp_ctx.stroke();
          }
        }
      }

      requestAnimationFrame(sp_draw);
    }

    // 初始化并绑定事件
    sp_resize();
    sp_createParticles();
    window.addEventListener('resize', function () {
      sp_resize();
      sp_createParticles();
    });
    window.addEventListener('mousemove', function (e) {
      sp_mouse.x = e.clientX;
      sp_mouse.y = e.clientY;
    });
    window.addEventListener('mouseout', function () {
      sp_mouse.x = null;
      sp_mouse.y = null;
    });

    sp_draw();
  }

  // DOM 就绪后启动动画
  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', sp_initCanvas);
  } else {
    sp_initCanvas();
  }
})();
