# 接口文档（sp_interface.md）

> 每次创建或修改接口后，在此追加：接口路径 | HTTP 方法 | 请求参数（含示例）| 响应格式（含 JSON 示例）| 修改时间
> 一律追加写入，禁止覆盖已有内容。

---

## 2026-12-09

### 接口路径
`/api/health`

### HTTP 方法
`GET`

### 请求参数（含示例）
无

示例：
```
GET http://localhost:8412/api/health
```

### 响应格式（含 JSON 示例）
成功（code=0）：
```json
{
  "code": 0,
  "msg": "服务正常",
  "data": {
    "status": "up",
    "time": "2026-12-09T06:00:00.000Z"
  }
}
```

### 修改时间
2026-12-09

---

## 2026-12-09（新增）

### 接口路径
`/api/db-test`

### HTTP 方法
`POST`

### 请求参数（含示例）
JSON Body：

| 字段 | 类型 | 必填 | 说明 |
|------|------|------|------|
| username | string | 否 | 数据库用户名，不传则取 backend/.env 的 DB_USER |
| password | string | 否 | 数据库密码，不传则取 backend/.env 的 DB_PASSWORD |

示例：
```
POST http://localhost:8412/api/db-test
Content-Type: application/json

{
  "username": "root",
  "password": "060701"
}
```

### 响应格式（含 JSON 示例）
成功（code=0）：
```json
{
  "code": 0,
  "msg": "数据库连接成功",
  "data": {
    "sp_version": "8.0.30"
  }
}
```

失败（code 非 0）：
```json
{
  "code": 1,
  "msg": "数据库连接失败：Access denied for user 'root'@'localhost' (using password: YES)",
  "data": {}
}
```

### 修改时间
2026-12-09

---

## 2026-12-09（新增）

### 接口路径
`/api/news`

### HTTP 方法
`GET`

### 请求参数（含示例）
无

示例：
```
GET http://localhost:8412/api/news
```

### 响应格式（含 JSON 示例）
成功（code=0）：按发布时间倒序返回全部新闻，`data.list` 为新闻数组，`data.total` 为总条数。
```json
{
  "code": 0,
  "msg": "获取新闻列表成功",
  "data": {
    "list": [
      {
        "id": 1,
        "title": "苹果发布新一代 M5 芯片：CPU 性能提升 40%，功耗下降 25%",
        "summary": "苹果在新品发布会上正式推出 M5 系列芯片……",
        "content": "北京时间 12 月 8 日，苹果公司……",
        "source": "苹果官网",
        "publish_time": "2026-12-08T02:30:00.000Z",
        "cover_img": ""
      }
    ],
    "total": 10
  }
}
```

失败（code 非 0）：
```json
{
  "code": 1,
  "msg": "获取新闻列表失败：Table 'sp_project.sp_news' doesn't exist",
  "data": {}
}
```

### 修改时间
2026-12-09

---

## 2026-12-09（新增）

### 接口路径
`/api/gallery`

### HTTP 方法
`GET`

### 请求参数（含示例）
无

示例：
```
GET http://localhost:8412/api/gallery
```

### 响应格式（含 JSON 示例）
成功（code=0）：按创建时间倒序返回全部图文，`data.list` 为图文数组，`data.total` 为总条数。
```json
{
  "code": 0,
  "msg": "获取图文列表成功",
  "data": {
    "list": [
      {
        "id": 1,
        "title": "未来科技城市",
        "description": "夜幕下的未来都市……",
        "img_url": "https://picsum.photos/seed/tech-city/600/400",
        "category": "科技",
        "create_time": "2026-12-09T01:00:00.000Z"
      }
    ],
    "total": 10
  }
}
```

失败（code 非 0）：
```json
{
  "code": 1,
  "msg": "获取图文列表失败：Table 'sp_project.sp_gallery' doesn't exist",
  "data": {}
}
```

### 修改时间
2026-12-09

---

## 2026-12-09（配置变更）跨域 CORS 显式放开

> 未新增/修改接口路径，仅调整 backend/server.js 的 CORS 中间件配置。

### 变更内容
将 `sp_app.use(sp_cors())` 改为显式配置：
```js
sp_app.use(sp_cors({
  origin: true,
  methods: ['GET', 'POST', 'PUT', 'DELETE', 'OPTIONS'],
  allowedHeaders: ['Content-Type', 'Authorization']
}));
```

### 目的
- `origin: true` 会把请求的 `Origin` 原样回显到 `Access-Control-Allow-Origin`，从而放行任意来源；
- 解决前端页面被直接双击以 `file://` 协议打开时，浏览器发出 `Origin: null` 导致跨域被拦截、请求异常的问题；
- 配合前端 `database.html` 将请求地址改为兼容 `file://` 的绝对地址（`file://` 下指向 `http://localhost:8412`），实现直接双击打开页面也能调用 `/api/db-test`。

### 修改时间
2026-12-09

---

## 2026-12-09 新增：高德 POI 关键字搜索（后端代理）

### 接口路径
`/api/amap/search`

### HTTP 方法
`GET`

### 请求参数
| 参数名 | 类型 | 必填 | 说明 |
|---|---|---|---|
| keywords | string | 是 | 搜索关键词，如「咖啡」 |
| city | string | 否 | 城市，默认「大连」 |
| page | number | 否 | 页码，默认 1 |
| offset | number | 否 | 每页条数，默认 20 |

请求示例：
```
GET /api/amap/search?keywords=%E5%92%96%E5%95%A1&city=%E5%A4%A7%E8%BF%9E&offset=20
```

### 响应格式
成功：
```json
{
  "code": 0,
  "msg": "搜索成功",
  "data": {
    "keywords": "咖啡",
    "city": "大连",
    "total": 600,
    "list": [
      {
        "sp_id": "B0FFH...",
        "sp_name": "瑞幸咖啡(泰华大厦B座大堂店)",
        "sp_type": "餐饮服务;咖啡厅;咖啡厅",
        "sp_address": "新开路91号泰华大厦B座F1层",
        "sp_tel": "0411-88888888",
        "sp_lng": 121.616667,
        "sp_lat": 38.916929,
        "sp_photo": "https://store.is.autonavi.com/...jpg",
        "sp_rating": "4.1",
        "sp_cost": "",
        "sp_cityname": "大连市",
        "sp_adname": "中山区"
      }
    ]
  }
}
```

失败：
```json
{ "code": 2, "msg": "缺少搜索关键字 keywords", "data": {} }
{ "code": 3, "msg": "未配置 AMAP_WEB_KEY，请检查 backend/.env", "data": {} }
{ "code": 4, "msg": "高德接口返回失败：INVALID_USER_KEY（10001）", "data": {} }
{ "code": 5, "msg": "搜索失败：...", "data": {} }
```

### 说明
- 后端使用 `backend/.env` 中的 `AMAP_WEB_KEY` 代理调用高德 Web 服务接口 `https://restapi.amap.com/v3/place/text`，Key 不下发到前端；
- 返回字段统一加 `sp_` 前缀；
- 前端调用方：`frontend/search.html`（搜索结果页），点击结果跳转 `detail.html?name=&addr=&tel=&type=&lng=&lat=&photo=&rating=`。

### 修改时间
2026-12-09

---

## 2026-12-09 新增：AI 智能助手对话（硅基流动大模型，后端代理）

### 接口路径
`/api/ai/chat`

### HTTP 方法
`POST`

### 请求参数
| 参数名 | 类型 | 必填 | 说明 |
|---|---|---|---|
| question | string | 是 | 用户问题，如「推荐大连适合朋友聚餐的地方」 |

请求示例：
```json
{ "question": "推荐大连适合朋友聚餐的地方" }
```

### 响应格式
成功：
```json
{
  "code": 0,
  "msg": "回答成功",
  "data": {
    "question": "推荐大连适合朋友聚餐的地方",
    "answer": "推荐您去大连的“大福如东海烤鱼”聚餐，环境舒适且菜品丰富……",
    "model": "Qwen/Qwen2.5-7B-Instruct"
  }
}
```

失败：
```json
{ "code": 2, "msg": "缺少问题内容 question", "data": {} }
{ "code": 3, "msg": "未配置 SILICONFLOW_API_KEY，请检查 backend/.env", "data": {} }
{ "code": 4, "msg": "大模型接口返回失败：...", "data": {} }
{ "code": 5, "msg": "调用大模型失败：...", "data": {} }
```

### 说明
- 后端读取 `backend/.env` 的 `SILICONFLOW_API_KEY` 与 `SILICONFLOW_MODEL`，代理调用 `https://api.siliconflow.cn/v1/chat/completions`，**Key 不下发到前端**；
- system 提示词设定为「高德地图出行助手」，限制回答 150 字以内；
- 超时 30 秒（`AbortSignal.timeout`）；
- 前端调用方：`frontend/ai.html`（AI 智能助手页），控制台输出返回数据。

### 修改时间
2026-12-09

---

## 2026-12-09 新增：后台管理接口（/api/admin/*）

后台管理接口统一挂载在 `/api/admin` 下，除登录接口外均需在请求头携带令牌：
`Authorization: Bearer <token>`，令牌有效期 2 小时，未携带或过期返回 HTTP 401 与 `{ "code": 401 }`。

### 1. 管理员登录
- 接口路径：`/api/admin/login`
- HTTP 方法：`POST`
- 请求参数：

```json
{ "username": "admin", "password": "060701" }
```

- 响应示例：

```json
{ "code": 0, "msg": "登录成功", "data": { "token": "YWRtaW46MTc2NTI2MDAwMDAwMA==", "username": "admin" } }
{ "code": 2, "msg": "账号或密码错误", "data": {} }
```

- 说明：账号密码来自 `backend/.env` 的 `ADMIN_USER` / `ADMIN_PASSWORD`。

### 2. 实体列表查询（搜索 + 分页）
- 接口路径：`/api/admin/{entity}`，entity 取值：`news` / `gallery` / `poi`
- HTTP 方法：`GET`
- 请求参数（Query）：

| 参数 | 类型 | 必填 | 说明 |
|---|---|---|---|
| page | number | 否 | 页码，默认 1 |
| pageSize | number | 否 | 每页条数，默认 10，最大 50 |
| keyword | string | 否 | 关键字，普通字符包含匹配 |

- 请求示例：`GET /api/admin/poi?page=1&pageSize=8&keyword=咖啡`
- 响应示例：

```json
{
  "code": 0,
  "msg": "查询成功",
  "data": {
    "sp_entity": "poi",
    "sp_list": [ { "id": 5, "name": "瑞幸咖啡(泰华大厦店)", "category": "美食", "address": "大连市中山区新开路91号", "rating": "4.1" } ],
    "sp_total": 10,
    "sp_page": 1,
    "sp_pageSize": 8
  }
}
```

### 3. 新增记录
- 接口路径：`/api/admin/{entity}`
- HTTP 方法：`POST`
- 请求参数：对应实体字段（news：title/summary/content/source/publish_time/cover_img；gallery：title/description/img_url/category/create_time；poi：name/address/category/lng/lat/tel/rating）
- 请求示例：

```json
{ "name": "测试地点A", "address": "大连市测试路1号", "category": "测试", "lng": "121.600000", "lat": "38.900000", "tel": "0411-00000000", "rating": "4.0" }
```

- 响应示例：

```json
{ "code": 0, "msg": "新增成功", "data": { "sp_id": 11 } }
```

### 4. 修改记录
- 接口路径：`/api/admin/{entity}/{id}`
- HTTP 方法：`PUT`
- 请求示例：`PUT /api/admin/poi/11`

```json
{ "name": "测试地点A-已修改", "rating": "4.9" }
```

- 响应示例：

```json
{ "code": 0, "msg": "修改成功", "data": { "sp_affected": 1 } }
{ "code": 3, "msg": "记录不存在或内容未变化", "data": {} }
```

### 5. 删除记录
- 接口路径：`/api/admin/{entity}/{id}`
- HTTP 方法：`DELETE`
- 响应示例：

```json
{ "code": 0, "msg": "删除成功", "data": { "sp_affected": 1 } }
{ "code": 3, "msg": "记录不存在", "data": {} }
```

### 6. 仪表盘统计
- 接口路径：`/api/admin/stats`
- HTTP 方法：`GET`
- 请求参数：无（需令牌）
- 响应示例：

```json
{
  "code": 0,
  "msg": "统计成功",
  "data": {
    "sp_cards": { "sp_newsTotal": 10, "sp_galleryTotal": 10, "sp_poiTotal": 10, "sp_categoryTotal": 6 },
    "sp_poiCategory": [ { "sp_name": "景点", "sp_value": 3 }, { "sp_name": "交通", "sp_value": 2 } ],
    "sp_newsSource": [ { "sp_name": "IT之家", "sp_value": 3 } ],
    "sp_typeRatio": [ { "sp_name": "科技新闻", "sp_value": 10 }, { "sp_name": "图文内容", "sp_value": 10 }, { "sp_name": "地点信息", "sp_value": 10 } ],
    "sp_recent7Days": [ { "sp_name": "2026-12-03", "sp_value": 1 }, { "sp_name": "2026-12-09", "sp_value": 1 } ]
  }
}
```

- 说明：`sp_recent7Days` 汇总近 7 天新闻发布时间、图集创建时间、地点创建时间的新增量，供折线图使用。
- 前端调用方：`frontend/admin.html`（后台管理）、`frontend/dashboard.html`（数据仪表盘，原生 Canvas 绘图）。

### 修改时间
2026-12-09


### 2026-12-18 后台管理实体调整为“用户信息”（/api/admin/user）

- 接口路径：/api/admin/user
- HTTP 方法：GET（列表，支持 keyword 模糊搜索 username/nickname/phone + page/pageSize 分页）、POST（新增）、PUT /api/admin/user/:id（修改）、DELETE /api/admin/user/:id（删除）
- 请求头：Authorization: Bearer <token>（登录 /api/admin/login 获得）
- 请求参数示例（列表）：

```
GET /api/admin/user?page=1&pageSize=8&keyword=王
```

- 响应格式示例：

```json
{
  "code": 0,
  "msg": "查询成功",
  "data": {
    "sp_entity": "user",
    "sp_total": 9,
    "sp_page": 1,
    "sp_pageSize": 8,
    "sp_list": [
      { "id": 1, "username": "supeng", "nickname": "苏鹏", "phone": "13800000001", "avatar": "", "status": 1, "create_time": "2026-12-01T01:15:00.000Z" }
    ]
  }
}
```

- 说明：原 /api/admin/news 实体已从后台管理中移除，科技新闻页面仍通过 /api/news 读取数据；后台管理三个选项卡调整为“用户信息 / 图文内容 / 地点信息”。
- 前端调用方：frontend/admin.html（列表、搜索、分页、新增、编辑、删除、详情）。
- 修改时间：2026-12-18

### 2026-12-18 新增地点库接口 /api/poi（前台读取后台新增的地点）

- 接口路径：/api/poi
- HTTP 方法：GET
- 请求参数：keyword（可选，模糊匹配名称/地址/分类）、limit（可选，默认 50）
- 请求示例：

```
GET /api/poi?keyword=咖啡&limit=20
```

- 响应格式：

```json
{
  "code": 0,
  "msg": "获取地点列表成功",
  "data": {
    "total": 1,
    "list": [
      { "id": 5, "name": "瑞幸咖啡(泰华大厦店)", "address": "大连市中山区新开路91号", "category": "美食",
        "lng": "121.616667", "lat": "38.916929", "tel": "0411-88880005", "rating": "4.1",
        "create_time": "2026-11-24T05:50:00.000Z" }
    ]
  }
}
```

- 说明：后台管理新增/修改/删除地点后，探索页（list.html）与搜索结果页（search.html）会同步变化；线上演示模式下这三个页面优先读取浏览器中的后台演示数据（localStorage: sp_offline_data）。
- 修改时间：2026-12-18

### 2026-12-18 新增数据库表结构接口 /api/db/tables（前端 db.html 展示）

- 接口路径：/api/db/tables
- HTTP 方法：GET
- 请求参数：无
- 响应格式（节选一张表）：

```json
{
  "code": 0,
  "msg": "获取数据库表结构成功",
  "data": {
    "list": [
      {
        "sp_name": "sp_user",
        "sp_label": "用户信息",
        "sp_comment": "用户信息表",
        "sp_total": 9,
        "sp_columns": [
          { "sp_field": "id", "sp_type": "int unsigned", "sp_nullable": "NO", "sp_key": "PRI", "sp_default": null, "sp_comment": "用户ID" }
        ],
        "sp_data": [ { "id": 1, "username": "supeng", "nickname": "苏鹏", "create_time": "2026-12-01T01:15:00.000Z" } ]
      }
    ]
  }
}
```

- 说明：字段结构来自 information_schema（字段名/类型/是否可空/键/默认值/注释），sp_data 为每张表前 8 条记录；线上展示读取静态快照 frontend/data/sp_tables.json。
- 前端页面：frontend/db.html（首页“数据库表结构”入口）。
- 修改时间：2026-12-18
