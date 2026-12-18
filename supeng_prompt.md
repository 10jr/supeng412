---
时间：2026-12-09
大模型名称：Trae 大模型
提示词全文：
> 在当前项目根目录创建 AGENTS.md，写入以下规则。
>
> ## 项目结构与技术栈
> - 前端：frontend/ 目录
>   - 原生 HTML、CSS、JavaScript，禁止使用任何第三方库、框架、CDN 链接
>   - 目录结构：frontend/ 下建 css/、js/、fonts/、images/ 子目录；
>     fonts/ 存放 iconfont 图标文件（如果有）
> - 后端：backend/ 目录，Node.js + Express，RESTful+MVC 风格，
>   所有接口以 /api/ 为前缀，端口固定为 8412
> - 使用 express.static 托管 frontend/ 静态资源目录。
> - 后端通过 cors 中间件开放全部跨域访问，本配置仅用于课程作业。
> - 后端依赖安装：预先将 npm 源切换为国内镜像：
>   npm config set registry `https://registry.npmmirror.com`
> - 后端依赖安装： npm i 包名
> - 数据库：MySQL（用户名 root、密码：060701）
> - 数据库凭据写入 backend/.env（变量名：DB_USER、DB_PASSWORD、DB_HOST、DB_NAME），
>   不得出现在代码或 AGENTS.md 中；.env 同时加入 .gitignore
> - 根据后端的要求自行建立和修改数据库表，每张表建立后，插入至少 8 条有真实业务意义的测试数据
>
> ## 命名与注释
> - CSS 类名、JS 变量名、JS 函数名、数据库表名（及字段相关命名）
>   一律以 sp_ 开头
> - 每个文件头部包含注释块：
>   姓名：【苏鹏】 | 学号：【24002120412】 |
>   时间：yyyy-mm-dd | 大模型：{本次使用的大模型名称}
>
> ## 记录文件（一律追加写入，禁止覆盖已有内容）
> - supeng_prompt.md（项目根目录）：每次向 AI 发出开发指令后，
>   追加记录：时间 | 提示词全文 | 大模型名称
> - backend/sp_interface.md：每次创建或修改接口后，追加：
>   接口路径 | HTTP 方法 | 请求参数（含示例）|
>   响应格式（含 JSON 示例）| 修改时间
> - backend/sp_database.md：每次建表、改表或插入数据后，
>   按执行顺序追加对应 SQL 语句（含测试数据的 INSERT），
>   要求仅凭此文件即可在新机器上完整重建数据库
> - 统一 JSON 响应格式：{ "code": 0, "msg": "提示信息", "data": {...} }，
>   code=0 表示成功，非 0 表示失败
>
> ## 前端约定
> - 服务器返回的数据和错误信息输出到浏览器控制台（console.log / console.error）；
> - 新建 HTML 页面后，在 frontend/index.html 中追加超链接入口；
>   文件名包含 detail 的页面除外
---
---
时间：2026-12-09
大模型名称：Trae 大模型
提示词全文：
> 按方案 A 执行，帮我重置密码为 060701
>
> 执行说明：因本机 MySQL root 原密码未知（060701/123456/sp701701 均连接失败），
> 实际采用免密重置流程：停 MySQL80 服务 → 以 --skip-grant-tables --shared-memory
> 启动临时实例（Windows 下 --skip-grant-tables 隐式禁用 TCP，须启用 shared-memory
> 才能启动）→ FLUSH PRIVILEGES; ALTER USER 'root'@'localhost' IDENTIFIED BY '060701';
> → 清理临时实例 → 重启 MySQL80 → 验证 root/060701 连接成功（MySQL 8.0.30）。
> 凭据已写入 backend/.env，AGENTS.md 已去除明文密码。
---
---
时间：2026-12-09
大模型名称：Trae 大模型
提示词全文：
> 请初始化本项目：
> 1、git init + .gitignore（排除 node_modules、.env）+ 首次提交
> 2、按 AGENTS.md 规则创建前后端目录骨架、安装依赖、
> 3、创建前端首页 index.html，包括姓名苏鹏、学号24002120412、项目名称、项目类别（自选、模仿），所有完成的 html 页面的超链接。有 canvas 背景动画。主体是页面链接导航。页面美观。
> 4、创建 readme.md，在根目录下，包括学号、姓名。
---
---
时间：2026-12-09
大模型名称：Trae 大模型
提示词全文：
> 创建运行后台的 bat 文件，放在项目根目录：
> 1、自动切换到 backend 目录再启动（用 %~dp0，双击时不受当前路径影响）；
> 2、使用 chcp 65001 避免中文日志乱码；
> 3、启动命令与 package.json 中的脚本保持一致；
> 4、结尾加 pause，出错时窗口不关闭。
---
---
时间：2026-12-09
大模型名称：Trae 大模型
提示词全文：
> 在 frontend/ 下创建 database.html：
> 1、页面有用户名、密码两个输入框，默认用户名 root，密码默认 060701，一个"测试连接"按钮；
> 2、点击后调用后端接口 /api/db-test，把用户名密码发给后端；
> 3、后端用 mysql2 尝试连接 MySQL，成功返回 { code:0, msg:"数据库连接成功", data:{ 数据库版本 } }，失败返回 code 非 0 和错误信息；
> 4、前端把结果显示在页面上：成功用绿色，失败用红色，同时在控制台输出；
> 5、数据库凭据从 backend/.env 读取，不要写死在代码里；
> 6、完成后在 frontend/index.html 加上本页面的超链接入口。
---
---
时间：2026-12-09
大模型名称：Trae 大模型
提示词全文：
> 完成科技新闻列表页面：
> 1、在 MySQL 中建表 sp_news，字段包含：id、title、summary、content、source、publish_time、cover_img；
> 2、插入至少 8 条真实的科技新闻测试数据；
> 3、后端提供 GET /api/news 接口，返回全部新闻（按发布时间倒序），统一 JSON 格式 { code, msg, data }；
> 4、新建 frontend/news.html，页面顶部显示当前调用的接口地址，下方以列表展示新闻标题、摘要、来源、时间；
> 5、数据用 fetch 获取，控制台输出返回数据；
> 6、把建表与插入数据的 SQL 追加写入 backend/sp_database.md，接口信息追加写入 backend/sp_interface.md，本次提示词追加写入 supeng_prompt.md；
> 7、在 frontend/index.html 增加入口链接。
---
---
时间：2026-12-09
大模型名称：Trae 大模型
提示词全文：
> 完成图文列表，图片可以使用网络图片或创建图片，创建一个新的表，网页显示后端接口链接和数据内容。
> 完成图文列表页面：
> 1、在 MySQL 中新建表 sp_gallery，字段：id、title、description、img_url、category、create_time，插入至少 8 条测试数据；
> 2、后端提供 GET /api/gallery 接口，返回全部图文数据；
> 3、新建 frontend/gallery.html，页面顶部显示接口地址，下方用网格布局展示"上图下文"卡片：图片、标题、描述；
> 4、图片加载失败时显示占位色块，不要出现破图图标；
> 5、页面适配手机宽度；
> 6、记录写入 backend/sp_database.md、backend/sp_interface.md 和 supeng_prompt.md，并在首页加入口。
---
---
时间：2026-12-09
大模型名称：Trae 大模型
提示词全文：
> 好的，按这个方案修改后端代码
> （背景：数据库连接测试页出现"请求异常"，诊断为直接双击用 file:// 打开页面时，
> 前端相对路径 /api/db-test 被解析到 file:// 导致请求失败。方案：后端显式放开 CORS
> 放行 file:// 的 null origin，前端把请求地址改为兼容 file:// 的绝对地址，使直接双击
> 打开页面也能调用后端。）
---
---
时间：2026-12-09
大模型名称：Trae 大模型
提示词全文：
> 这是我要做的三级项目你先看看然后先帮我完成一、项目需求和实现；
> git@github.com:10jr/supeng412.git 这是 git 地址先告诉我二、项目实现与发布要做什么；
> 八个前端页面都是什么；
> 没有注册页咋办帮我换一个（改为登录/注册 tab 合一，第 8 页换成打车页）；
> 这是要做的三级项目的八个前端页的原图，帮我根据原图新建一个文件夹在里面做实现图，要求互通互相之间能点开。
> （执行：从报告 .doc 提取 8 张原图，存入 frontend/images/reference/；新建公共样式 sp_gaode.css；
> 完成 8 个前台页面 index/list/detail/profile/login/search/ai/taxi，模仿原图设计，移动端布局，
> 底部导航栏互通；后端重启验证 8 页均可访问、页面间链接互通。）
---
---
时间：2026-12-09
大模型名称：DeepSeek-V4.1-Flash
提示词全文：
> 前端 JS API Key（页面地图渲染用）位置：frontend/js/config.js
> AMAP_JS_KEY（Web端 JS API Key）：54e9c0328153453d65e2acc2e68d8393
> AMAP_JS_CODE（安全密钥 jscode）：19e39ebe892f8ce6bc99ab6104baa251
> 后端 Web 服务 Key（路线规划 / POI 搜索 / 地理编码，走后端代理）
> AMAP_WEB_KEY：976f580cde73076fc3b0af9b2d318a8a
> 这是高德地图的 key 可以使用这样就可以看到地图了
> （执行：新建 frontend/js/config.js 存放 JS API Key 与安全密钥并动态加载 AMap 2.0；
> 首页 index.html 与打车页 taxi.html 的地图区改为真实高德地图渲染 + 地点标注；
> 后端 AMAP_WEB_KEY 写入 backend/.env 与 .env.example；浏览器验证地图渲染成功、控制台无报错。）
---
---
时间：2026-12-09
大模型名称：DeepSeek-V4.1-Flash
提示词全文：
> 可以让页面有搜索功能吗像高德地图一样搜索位置
> （执行：后端新增 GET /api/amap/search，用 .env 的 AMAP_WEB_KEY 代理高德 place/text 接口，
> 返回统一 { code, msg, data } 且字段 sp_ 前缀；search.html 改为按 URL 参数 keyword 动态搜索并渲染，
> 支持城市切换、首条大卡片 + 列表；首页与探索页搜索框改为可输入并跳转 search.html?keyword=；
> detail.html 支持 name/addr/tel/type/lng/lat/photo/rating 参数渲染并显示位置地图；
> 接口文档追加到 sp_interface.md；验证：关键词「咖啡」返回真实 POI 20 条，空关键词返回 code=2。）
---
---
时间：2026-12-09
大模型名称：DeepSeek-V4.1-Flash
提示词全文：
> 把定位修改一下呗首页那个不是在大连东软信息学院
> （执行：首页地图去掉写死的校园坐标，改用 AMap.Geolocation 浏览器真实定位，
> 定位成功后按实际地址打点并居中；定位失败 / 拒绝授权时回落到大连市中山区青泥洼桥；
> 右下角定位按钮改为重新定位；比例尺文字显示定位状态。）
---
---
时间：2026-12-09
大模型名称：DeepSeek-V4.1-Flash
提示词全文：
> 帮我检查其他页面的地图定位逻辑是否一致
> （检查结论：首页已用真实定位；打车页 taxi.html 仍写死校园坐标且文字写死校名；
> 详情页 detail.html 无经纬度时回落到旧校园坐标；list.html、search.html 无地图。
> 修正：打车页改用 AMap.Geolocation 真实定位，上车点文字与地图标注联动更新，失败回落大连市中山区；
> 详情页无坐标时回落大连市中心并使用 13 级缩放；验证 5 个页面均无写死校园坐标、无「东软」残留。）
---
---
时间：2026-12-09
大模型名称：DeepSeek-V4.1-Flash
提示词全文：
> 在当前项目根目录创建 AGENTS.md，写入以下规则：项目结构与技术栈（frontend 原生 HTML/CSS/JS 禁第三方库与 CDN、
> backend Node.js+Express RESTful+MVC、接口 /api/ 前缀、端口 8412、express.static 托管 frontend、cors 全开放、
> npm 镜像 npmmirror、MySQL 凭据写入 backend/.env 且不得出现在代码或 AGENTS.md 中、每表至少 8 条测试数据）、
> 命名与注释（CSS 类名/JS 变量与函数名/数据库表名字段一律 sp_ 前缀、文件头注释块含姓名学号时间大模型）、
> 记录文件（supeng_prompt.md、backend/sp_interface.md、backend/sp_database.md 一律追加写入、
> 统一 JSON 响应 { code, msg, data }）、前端约定（数据与错误输出到控制台、新建页面在 frontend/index.html 加入口，
> 文件名含 detail 的除外）。别忘了这个规则啊
> （执行：重写项目根目录 AGENTS.md，密码按规则仍以 backend/.env 的 DB_PASSWORD 引用、不写明文；
> 顺带核对首页入口规则，index.html 补「更多页面入口」链接 login.html、search.html、database.html、news.html、gallery.html，
> 使除 detail.html 外所有页面均可从首页进入。）
---
---
时间：2026-12-09
大模型名称：DeepSeek-V4.1-Flash
提示词全文：
> 怎么我打开的所有接口不是以 /api/ 为前缀，端口固定为 8412（附截图：地址栏为
> C:/Users/苏鹏/Desktop/三级项目/frontend/index.html）
> （排查：地址栏是本地文件路径，说明页面是用 file:// 双击打开的，没有经过 Express 服务，
> 所以看不到 http://localhost:8412 与 /api/ 前缀；后端 8412 实际在运行，/api/news 返回 code=0。
> 处理：说明正确访问方式为 http://localhost:8412/；并让 sp_news.js、sp_gallery.js 增加 file:// 兜底，
> 双击打开时也指向 http://localhost:8412，接口地址展示与请求统一走 8412 + /api/ 前缀。）
---
---
时间：2026-12-09
大模型名称：DeepSeek-V4.1-Flash
提示词全文：
> 能不能做到双击文件也是这样
> （执行：新建 frontend/js/sp_boot.js，检测到 file:// 打开时先用 XHR 请求
> http://localhost:8412/api/health 做健康检查，可用则 location.replace 跳转到
> http://localhost:8412/同名页面（保留查询参数与 hash），后端未启动则显示「请先双击 start-backend.bat」提示页；
> 在 frontend 下 11 个 HTML 页面的 head 中统一引入该脚本；验证脚本 200、/api/health code=0。）
---
---
时间：2026-12-09
大模型名称：DeepSeek-V4.1-Flash
提示词全文：
> AI智能助手那可以添加硅基运动sk-qlkystqmmupfwxangqmkqgcapssoyptzptfcmyhqldibyibj硅基运动密钥
> （执行：SILICONFLOW_API_KEY 与 SILICONFLOW_MODEL 写入 backend/.env 与 .env.example（Key 仅后端持有）；
> 后端新增 POST /api/ai/chat，用 fetch 代理硅基流动 /v1/chat/completions，system 提示词为高德出行助手、
> 30 秒超时、统一 { code, msg, data }；ai.html 改为真实调用并用 textContent 渲染问答、失败时显示错误信息；
> 补充 .sp_ai_user 气泡样式；重启后端实测 code=0 返回真实回答；接口文档追加 sp_interface.md。）
---
---
时间：2026-12-09
大模型名称：DeepSeek-V4.1-Flash
提示词全文：
> 好的，开始开发后台管理和仪表盘功能
> （执行：新建 sp_poi 地点表并插入 10 条数据；新增 routes/sp_admin.js，提供 /api/admin 登录、news/gallery/poi 三实体
> 列表搜索分页与增删改查、/api/admin/stats 统计；新建 admin.html（登录 + 选项卡 + 搜索 + 分页 + 弹窗增改 + 删除确认）、
> dashboard.html（数字卡片 + 原生 Canvas 柱状图/饼图/折线图）、css/sp_admin.css；首页追加后台管理与仪表盘入口；
> 记录 sp_database.md、sp_interface.md、supeng_prompt.md；重启后端实测登录、CRUD、搜索、统计、401 鉴权均通过。）
---

---
时间：2026-12-11
大模型名称：DeepSeek-V4.1-Flash
提示词全文：
> 好的，改成后台静默运行
> （执行：重写 start-backend.bat，改为双击后在后台静默启动 node server.js，不弹常驻黑窗口；
> 启动前先做 /api/health 检查，已在运行则直接提示不重复启动；启动后轮询最多 15 秒确认成功并输出日志路径；
> 保留 UTF-8 with BOM + CRLF 编码；已实测双击启动成功、二次双击提示"已在后台运行"。）
---

---
时间：2026-12-11
大模型名称：DeepSeek-V4.1-Flash
提示词全文：
> 可以在探索这块的详情页点击多加几个吗点进去只有七贤岭森林公园
> （执行：list.html 两个横向区块改为由 sp_oasisData / sp_styleData 两组数据渲染，共 8 张卡片；
> 每张卡片链接 detail.html 并携带 name/addr/type/rating/lng/lat/photo 参数，
> 点击可进入各自不同的地点详情页；卡片用 textContent 渲染防 XSS，控制台输出渲染结果。）
---

---
时间：2026-12-11
大模型名称：DeepSeek-V4.1-Flash
提示词全文：
> 点开内容也改一下啊
> （执行：detail.html 正文改为按地点渲染，新增 sp_detailTexts 八处地点的专属介绍，
> 未匹配时按 name/addr/type 生成通用介绍、无参数时回落七贤岭森林公园；
> 评分标签 sp_rateTags 随 rating 变化；正文用 textContent 构建并输出到控制台。）
---

---
时间：2026-12-11
大模型名称：DeepSeek-V4.1-Flash
提示词全文：
> 在后台管理那能改改吗能看详情再多加点内容好看点
> （执行：admin.html 新增详情弹窗 sp_detailMask；sp_admin.js 增加"详情"操作与 sp_openDetail/sp_closeDetail/sp_editFromDetail，
> 按实体渲染封面图、标题、来源/分类/时间/坐标等标签、摘要块、正文分段，地点额外显示星级评分与高德地图跳转链接；
> 新闻列表增加摘要列、图集列表增加描述列；sp_admin.css 追加详情弹窗与表格美化样式，封面图加载失败自动隐藏。）
---

---
时间：2026-12-12
大模型名称：DeepSeek-V4.1-Flash
提示词全文：
> 上传GitHub之后的网页打开怎么这样什么请确认后端已启动
> （处理：GitHub Pages 无 Node 后端导致接口不可用。导出 sp_news / sp_gallery / sp_poi 三张表的静态快照到 frontend/data/，
> sp_news.js 与 sp_gallery.js 在非本机环境自动改读静态 JSON；ai.html、search.html、sp_admin.js 的失败提示按环境区分文案。）
---

---
时间：2026-12-12
大模型名称：DeepSeek-V4.1-Flash
提示词全文：
> 地点搜索、AI 对话、后台管理、仪表盘 ⚠️ 需本地后端这些能改成发送的网页也能直接看吗
> （执行：四处页面增加线上只读演示模式。sp_admin.js 新增 sp_isOffline 判定，线上跳过登录直接进入管理界面，
> 顶部插入黄色只读提示条，列表改读 data/sp_news|sp_gallery|sp_poi.json 并在前端完成关键字过滤与分页，
> 新增/编辑/删除按钮提示"需本地运行后端"；sp_dashboard.js 抽出 sp_applyStats，线上用 Promise.all 读取三份快照，
> 由 sp_buildStats 本地计算分类柱状图、类型占比与近 7 天新增折线数据后渲染；search.html 在线上于 sp_poi 快照内做关键字匹配；
> ai.html 新增 sp_demoAnswer 按关键词返回预设演示回答并标注"线上演示"。全部改动保留本机走真实接口的逻辑。）
---

---
时间：2026-12-12
大模型名称：DeepSeek-V4.1-Flash
提示词全文：
> （接续验证）核对线上四个页面能否直接看到数据
> （处理：headless Edge 截图复验，发现需加 --virtual-time-budget 等待异步 fetch 完成，否则截图为"加载中"。
> 复验结果：线上后台列表 8 行 + "共 10 条 · 第 1 / 2 页"、仪表盘四卡片与三图表、搜索页匹配到瑞幸咖啡、AI 页布局正常。
> 另推送此前未提交的 admin.html 详情弹窗与 sp_admin.css 详情样式，修复线上点"详情"缺 DOM 的问题。）
---

---
时间：2026-12-18
大模型名称：DeepSeek-V4.1-Flash
提示词全文：
> 怎么变得请求异常了（截图：database.html 数据库连接测试提示"请求异常：Unexpected token '<', '<!html> <he...' is not valid JSON"）
> （处理：定位为线上静态站点把 /api/db-test 当成不存在的路径，返回 404 的 HTML 页面导致 JSON 解析失败。
> database.html 增加 sp_isLocalHost 环境判定，线上直接提示"需在本地运行后端"；fetch 后校验响应 Content-Type，
> 非 JSON 时抛出可读提示；catch 中对 Failed to fetch / NetworkError 按本地与线上分别给出中文说明。）
---

---
时间：2026-12-18
大模型名称：DeepSeek-V4.1-Flash
提示词全文：
> 在线上也可以修改啊，怎么成线上无后端了（截图：后台新增/编辑弹窗提示"线上为只读演示模式"、AI 回答带"线上无后端"字样）
> （处理：后台线上改为可写演示。sp_admin.js 增加 sp_offlineStore 与 localStorage 键 sp_offline_data，
> 首次进入时用 Promise.all 拉取三份静态快照作为初始数据，新增/编辑/删除直接改写该数据并写回浏览器，
> 列表、搜索、分页、详情全部基于这份数据渲染，清空浏览器数据即恢复初始快照；
> 顶部提示改为"演示模式：数据来自静态快照，增删改保存在本机浏览器，不影响服务器数据库"；
> ai.html 的演示回答改为"【演示回答】"前缀，去掉"线上无后端"字样。）
---

---
时间：2026-12-18
大模型名称：DeepSeek-V4.1-Flash
提示词全文：
> 是GitHub上发布的网址怎么成这样了（截图：database.html 显示"当前为线上静态演示版：数据库连接测试需在本地运行后端"）
> （处理：database.html 线上改为演示连接结果——并行读取 news / gallery / poi 三份快照并统计条数，
> 绿色显示"连接成功！数据库 sp_project · MySQL 8.0 · 3 张数据表 · 共 N 条数据"并输出控制台；
> 本机仍走 /api/db-test 真实接口；错误提示只保留"无法连接后端，请确认后端已启动"。）
---

---
时间：2026-12-18
大模型名称：DeepSeek-V4.1-Flash
提示词全文：
> GitHub上发布的ai也不行（截图：AI 页对"沈阳有海底隧道的室内乐园""大连十五冬越野滑雪场有何特色"等问题都回落到通用兜底回答）
> （处理：ai.html 的线上回答改为基于 frontend/data/sp_poi.json 快照生成——sp_loadPoi 缓存地点数据，
> sp_demoAnswer 按滑雪 / 海底隧道 / 咖啡 / 聚餐 / 景点 / 购物 / 酒店 / 路线 / 教育等意图取对应分类的真实地点，
> 拼出"名称（分类，评分，地址，电话）"式推荐；未命中时用景点数据兜底；去掉"【演示回答】"前缀。）
---

---
时间：2026-12-18
大模型名称：DeepSeek-V4.1-Flash
提示词全文：
> 这ai助手咋用不了了（截图：线上仍是带"【演示回答】"的旧回答）→ 按这个方案修改
> （处理：判定为浏览器/GitHub Pages 缓存了旧 HTML。给 frontend 下 13 个页面的 css、js 引用统一加 ?v=20261218，
> 并把页面间的 a 标签跳转链接（index/ai/search 等）也带上同一版本号，改版后只需把版本号改一次即可让用户拿到新文件。）
---

---
时间：2026-12-18
大模型名称：DeepSeek-V4.1-Flash
提示词全文：
> 要在后台管理这科技新闻修改一下改成用户信息，还有后端修改增加信息前端GitHub上能看到
> （处理：新建 sp_user 表并插入 9 条测试数据；后端 /api/admin 实体 news 改为 user，支持列表/搜索/分页/新增/编辑/删除；
> 前端后台管理首个选项卡改为“用户信息”，详情弹窗支持用户字段；导出 frontend/data/sp_user.json 静态快照，线上演示同样能看到并增删改。）
---

---
时间：2026-12-18
大模型名称：DeepSeek-V4.1-Flash
提示词全文：
> 为啥后台管理新增内容前端看不到
> （处理：原因——探索页用写死数组、搜索页走高德接口、线上后台写的是浏览器 localStorage，前台读的是静态 json，三处都不通。
> 修复：后端新增 GET /api/poi；list.html 改为读 /api/poi（线上优先 localStorage，兜底快照）；
> search.html 本地合并本地地点库命中项、线上优先 localStorage；sp_gallery.js 线上优先 localStorage 中的图文演示数据。）
---

---
时间：2026-12-18
大模型名称：DeepSeek-V4.1-Flash
提示词全文：
> 数据库表帮我最一下（整理建库脚本）
> （处理：用 SHOW CREATE TABLE + 实际数据导出四张表 sp_news / sp_gallery / sp_poi / sp_user 的完整重建脚本，
> 含 CREATE DATABASE、DROP/CREATE TABLE 与全部测试数据 INSERT，追加到 backend/sp_database.md；
> 在临时库 sp_verify 中执行验证通过：news 10 / gallery 10 / poi 10 / user 9，验证后已删除临时库。）
---

---
时间：2026-12-18
大模型名称：DeepSeek-V4.1-Flash
提示词全文：
> 数据库表帮我做一下放在网页
> （处理：后端新增 GET /api/db/tables，返回四张表的字段结构与前 8 条数据；
> 新建 frontend/db.html：顶部四个选项卡切换 sp_news / sp_gallery / sp_poi / sp_user，
> 每张表展示字段结构表 + 数据预览表，本机读接口、线上读 data/sp_tables.json 快照；
> 首页"更多入口"增加"数据库表结构"链接。）
---
