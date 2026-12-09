# 三级项目 · 全栈 Web 应用

- **学号**：24002120412
- **姓名**：苏鹏
- **项目类别**：自选

## 项目简介

课程项目脚手架，采用前后端分离架构：前端使用原生 HTML / CSS / JavaScript，后端使用 Node.js + Express，数据库使用 MySQL。

## 技术栈

- 前端：原生 HTML、CSS、JavaScript（无任何第三方库、框架、CDN）
- 后端：Node.js + Express，RESTful + MVC 风格
- 数据库：MySQL 8.0
- 静态资源托管：`express.static` 托管 `frontend/` 目录
- 跨域：后端通过 `cors` 中间件开放全部跨域访问（仅用于课程作业）

## 目录结构

```
三级项目/
├── AGENTS.md              # 项目开发规范（AI 编码规则）
├── README.md
├── .gitignore
├── supeng_prompt.md       # 开发指令记录（追加）
├── frontend/              # 前端
│   ├── index.html         # 首页（含 canvas 背景动画 + 页面导航）
│   ├── css/               # 样式
│   ├── js/                # 脚本
│   ├── fonts/             # iconfont 图标（如有）
│   └── images/            # 图片资源
└── backend/               # 后端
    ├── .env               # 数据库凭据（不提交，见 .env.example）
    ├── .env.example
    ├── package.json
    ├── server.js          # 服务入口，端口 8412
    ├── config/sp_db.js    # MySQL 连接池
    ├── routes/sp_api.js   # /api 路由
    ├── controllers/       # 控制器（MVC）
    ├── models/            # 模型（MVC）
    ├── middleware/        # 中间件
    ├── sp_interface.md    # 接口文档（追加）
    └── sp_database.md     # 数据库变更 SQL 记录（追加）
```

## 环境准备

1. 安装 Node.js
2. 将 npm 源切换为国内镜像：
   ```
   npm config set registry https://registry.npmmirror.com
   ```
3. 在 `backend/` 下复制 `.env.example` 为 `.env`，填写数据库凭据：
   ```
   DB_USER=root
   DB_PASSWORD=你的密码
   DB_HOST=127.0.0.1
   DB_PORT=3306
   DB_NAME=你的数据库名
   ```

## 安装与启动

```bash
cd backend
npm install
npm start
```

启动后访问：
- 首页：http://localhost:8412/
- 健康检查接口：http://localhost:8412/api/health

## 规范约定

- 所有 CSS 类名、HTML id、JS 变量/函数、数据库表名及字段均以 `sp_` 开头
- 统一 JSON 响应格式：`{ "code": 0, "msg": "提示信息", "data": {...} }`（code=0 成功，非 0 失败）
- 所有接口以 `/api/` 为前缀，后端端口固定 8412
- 数据库凭据仅存于 `backend/.env`，不得出现在代码或文档中
