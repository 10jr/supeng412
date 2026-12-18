# 数据库变更记录（sp_database.md）

> 每次建表、改表或插入数据后，按执行顺序在此追加对应 SQL 语句（含测试数据的 INSERT）。
> 要求仅凭此文件即可在新机器上完整重建数据库。
> 一律追加写入，禁止覆盖已有内容。

---

<!-- 暂无数据库变更。建库建表后在此追加 SQL。 -->

## 2026-12-09 科技新闻模块：建库 + 建表 + 测试数据

> 执行顺序：先建库 sp_project，再建表 sp_news，最后插入 10 条测试数据。
> 数据库凭据来自 backend/.env，以下 SQL 可在新机器上完整重建该模块。

```sql
-- 科技新闻模块：建库、建表与测试数据
CREATE DATABASE IF NOT EXISTS sp_project DEFAULT CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci;
USE sp_project;

DROP TABLE IF EXISTS sp_news;
CREATE TABLE sp_news (
  id INT UNSIGNED NOT NULL AUTO_INCREMENT COMMENT '新闻ID',
  title VARCHAR(200) NOT NULL COMMENT '新闻标题',
  summary VARCHAR(500) NOT NULL COMMENT '新闻摘要',
  content TEXT NOT NULL COMMENT '新闻正文',
  source VARCHAR(100) NOT NULL COMMENT '新闻来源',
  publish_time DATETIME NOT NULL COMMENT '发布时间',
  cover_img VARCHAR(500) DEFAULT NULL COMMENT '封面图URL',
  PRIMARY KEY (id),
  KEY idx_publish_time (publish_time)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci COMMENT='科技新闻表';

INSERT INTO sp_news (title, summary, content, source, publish_time, cover_img) VALUES
('苹果发布新一代 M5 芯片：CPU 性能提升 40%，功耗下降 25%',
 '苹果在新品发布会上正式推出 M5 系列芯片，采用第二代 3nm 工艺，CPU 性能较上代提升 40%，同时功耗降低 25%，将率先搭载于新款 MacBook Pro 与 iMac。',
 '北京时间 12 月 8 日，苹果公司在线上发布会中正式发布了新一代 M5 系列芯片。该芯片基于台积电第二代 3nm 工艺打造，CPU 部分由 12 核心组成（6 性能核 + 6 能效核），相比 M4 单核性能提升约 40%，多核性能提升 30%。GPU 部分升级为 16 核，支持硬件光追。M5 还内置了新一代 16 核神经网络引擎，AI 算力达到每秒 38 万亿次运算。续航方面，得益于能效核改进与新的电源管理设计，整机功耗较上代下降 25%。新款 M5 将率先搭载于 14 英寸与 16 英寸 MacBook Pro 及 iMac，下月起正式发售。',
 '苹果官网', '2026-12-08 10:30:00', ''),
('OpenAI 正式推出 GPT-6 多模态大模型：支持实时视频理解',
 'OpenAI 发布 GPT-6 大模型，原生支持文本、图像、音频与实时视频理解，推理速度提升 3 倍，在多项基准测试中刷新纪录。',
 'OpenAI 于 12 月 7 日宣布推出下一代大模型 GPT-6。该模型在多模态能力上实现重大突破，原生支持文本、图像、音频以及实时视频流的理解与生成。官方称 GPT-6 的推理速度较 GPT-4o 提升 3 倍，上下文窗口扩展至 100 万 tokens。在 MMLU、HumanEval 等学术基准测试中，GPT-6 均取得最高分。此外，模型新增了长视频分析能力，可一次性处理 1 小时以上的视频内容。OpenAI 表示 GPT-6 已通过 API 向 Plus 与企业用户开放，开发者可在平台直接调用。',
 '36氪', '2026-12-07 21:15:00', ''),
('华为 Mate 70 系列销量突破 1000 万台，创系列历史新高',
 '华为官方宣布 Mate 70 系列上市六周全球销量突破 1000 万台，成为该系列有史以来销量最快破千万的机型。',
 '华为终端官方 12 月 6 日发布的数据显示，Mate 70 系列自 10 月 22 日开售以来，全球累计销量已突破 1000 万台，仅用时六周，创下 Mate 系列历史最快纪录。其中 Mate 70 Pro 与 Mate 70 Pro+ 占据了约七成销量。分析认为，麒麟 9100 芯片的强劲性能与全新鸿蒙 5.0 系统体验是销量增长的核心驱动力，后置可变光圈镜头与第二代玄武框架也获得用户好评。华为表示将持续提升产能，保障市场供应。',
 '第一财经', '2026-12-06 18:45:00', ''),
('特斯拉向北美用户推送 FSD V13：端到端模型全面升级',
 '特斯拉开始向北美车主推送 FSD V13 版本，采用全新端到端神经网络，城市道路与高速通行能力进一步提升。',
 '特斯拉 12 月 5 日起向北美地区 FSD 订阅用户分批推送 V13 版本软件更新。新版本引入了全新的端到端神经网络架构，将感知、预测与规划整合到单一模型中，官方称城市道路接管率降低 40%。在高速场景下，V13 提升了车道变换决策与汇入匝道的流畅度，并优化了雨天与夜间的视觉识别能力。特斯拉表示后续将逐步开放给欧洲与亚太地区用户，中国市场预计将于明年一季度启动测试。',
 '雷锋网', '2026-12-05 09:20:00', ''),
('英伟达发布 RTX 5090 显卡：单精度算力达 100 TFLOPS',
 '英伟达在 GTC 大会上发布旗舰显卡 RTX 5090，采用 Blackwell 架构，单精度浮点算力突破 100 TFLOPS，AI 性能提升 3 倍。',
 '英伟达在 12 月 4 日的 GTC 大会上正式发布面向消费级市场的旗舰显卡 GeForce RTX 5090。该卡基于 Blackwell 架构，搭载 32GB GDDR7 显存，显存位宽 512-bit。单精度浮点算力达到 100 TFLOPS，FP8 AI 算力突破 2000 TFLOPS，较上代 RTX 4090 提升约 3 倍。RTX 5090 还支持新一代 DLSS 4 多帧生成技术，可在 4K 分辨率下将游戏帧率提升至 4 倍。官方建议零售价为 1999 美元，将于本月底上市。',
 '中关村在线', '2026-12-04 14:00:00', ''),
('中国科学家实现 1024 量子比特纠缠，刷新世界纪录',
 '中国科学技术大学研究团队成功实现 1024 个超导量子比特的真纠缠，再次刷新量子计算领域世界纪录。',
 '由中国科学技术大学潘建伟、朱晓波团队领衔的研究小组 12 月 2 日在国际顶级期刊发表论文，宣布成功实现 1024 个超导量子比特的真纠缠态制备与验证。这一成果将此前的纪录大幅提升，标志着我国在超导量子计算领域继续保持国际领先地位。实验中，研究团队通过高精度的量子调控与纠错技术，有效抑制了比特间的串扰与退相干。专家表示，这一突破为未来实现可容错通用量子计算奠定了重要基础，有望在药物模拟、密码破译等领域发挥关键作用。',
 '新华网', '2026-12-02 16:30:00', ''),
('SpaceX 星舰完成第七次试飞：助推器与飞船同时回收成功',
 'SpaceX 星舰完成第七次综合飞行测试，超重型助推器与飞船均成功返回发射塔架捕获，全流程回收技术取得历史性突破。',
 '美东时间 11 月 30 日，SpaceX 在得州星舰基地发射星舰进行第七次综合飞行测试。本次飞行中，超重型助推器 B11 与飞船 S30 均顺利完成点火、分离与受控返回，并由发射塔架的机械臂成功捕获，实现助推器与飞船同时回收。整个飞行持续约 65 分钟，飞船完成了亚轨道飞行并溅落在预定海域。马斯克在社交媒体上表示，这是星舰项目的一个重大里程碑，为未来月球与火星任务铺平了道路。下一次试飞预计将尝试飞船的在轨推进剂加注。',
 '澎湃新闻', '2026-11-30 10:00:00', ''),
('谷歌发布 Gemini 3 大模型：长上下文支持 200 万 tokens',
 '谷歌发布下一代大模型 Gemini 3，原生支持 200 万 tokens 长上下文，多模态理解能力全面增强，面向开发者开放。',
 '谷歌 11 月 28 日在开发者大会上发布了下一代旗舰大模型 Gemini 3。新版本原生支持 200 万 tokens 的超长上下文窗口，可一次性处理数百万字的文档或数小时的音视频内容。多模态方面，Gemini 3 增强了对复杂图表、公式与代码的理解能力，数学推理基准成绩提升显著。谷歌同时推出了轻量化版本 Gemini 3 Flash，延迟降低 50%。Gemini 3 已通过 Google AI Studio 与 Vertex AI 向开发者开放，并将深度集成到搜索、Workspace 与安卓系统中。',
 '机器之心', '2026-11-28 11:40:00', ''),
('小米 SU7 Ultra 量产版正式上市：零百加速 1.98 秒',
 '小米汽车正式发布 SU7 Ultra 量产版，搭载四电机驱动系统，零百加速 1.98 秒，售价 52.99 万元起。',
 '小米汽车 11 月 25 日在北京举行发布会，正式推出 SU7 Ultra 量产版。新车搭载四电机四驱系统，综合最大功率超过 1500 马力，最大扭矩 1900 牛米，零百公里加速仅需 1.98 秒，最高时速 350 公里每小时。电池方面采用 150 千瓦时麒麟电池，CLTC 续航达到 800 公里，并支持 800V 高压快充。SU7 Ultra 还配备了小米自研的智能驾驶系统与全栈自研座舱芯片，售价 52.99 万元起，将于 12 月启动交付。雷军表示，SU7 Ultra 的目标是在性能上对标顶级超跑。',
 '汽车之家', '2026-11-25 20:00:00', ''),
('NASA 公布阿尔忒弥斯 III 登月名单：将送首位女性登月',
 'NASA 公布阿尔忒弥斯 III 任务乘组名单，将把首位女性与首位有色人种宇航员送上月球表面，计划 2027 年实施。',
 '美国国家航空航天局 11 月 20 日公布了阿尔忒弥斯 III 载人登月任务的乘组名单。此次任务将把 4 名宇航员送往月球，其中 2 人将踏上月面，包括历史上首位登月的女性宇航员与首位有色人种宇航员。任务计划于 2027 年在月球南极区域着陆，宇航员将开展为期一周的科学考察，采集月球土壤与岩石样本。阿尔忒弥斯 III 将使用太空发射系统火箭与猎户座飞船，月面着陆器由蓝色起源公司研制。NASA 局长表示，这标志着人类重返月球计划进入关键实施阶段。',
 '央视新闻', '2026-11-20 09:00:00', '');
```

## 2026-12-09 图文列表模块：建表 + 测试数据

> 执行顺序：使用已存在的 sp_project 库，建表 sp_gallery，再插入 10 条测试数据。
> 图片使用 picsum.photos 网络图源（seed 固定保证可复现），前端对加载失败做占位色块兜底。

```sql
-- 图文列表模块：建表与测试数据（使用已存在的 sp_project 库）
USE sp_project;

DROP TABLE IF EXISTS sp_gallery;
CREATE TABLE sp_gallery (
  id INT UNSIGNED NOT NULL AUTO_INCREMENT COMMENT '图文ID',
  title VARCHAR(200) NOT NULL COMMENT '标题',
  description VARCHAR(500) NOT NULL COMMENT '描述',
  img_url VARCHAR(500) NOT NULL COMMENT '图片地址',
  category VARCHAR(50) NOT NULL COMMENT '分类',
  create_time DATETIME NOT NULL COMMENT '创建时间',
  PRIMARY KEY (id),
  KEY idx_category (category)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci COMMENT='图文列表表';

INSERT INTO sp_gallery (title, description, img_url, category, create_time) VALUES
('未来科技城市', '夜幕下的未来都市，霓虹灯光与飞行汽车交织，展现科技与城市生活的融合之美。', 'https://picsum.photos/seed/tech-city/600/400', '科技', '2026-12-09 09:00:00'),
('雪山日出', '清晨第一缕阳光洒在雪峰之巅，云海翻涌，宁静而壮阔的自然奇观。', 'https://picsum.photos/seed/snow-mountain/600/400', '自然', '2026-12-08 14:30:00'),
('海滨日落', '金色夕阳缓缓沉入海平面，波光粼粼，沙滩上留下长长的影子。', 'https://picsum.photos/seed/beach-sunset/600/400', '旅行', '2026-12-07 18:20:00'),
('城市天际线', '现代摩天大楼群拔地而起，玻璃幕墙倒映着天空，彰显城市的蓬勃发展。', 'https://picsum.photos/seed/city-skyline/600/400', '建筑', '2026-12-06 11:00:00'),
('森林小径', '阳光透过茂密的树叶洒落在林间小道，空气中弥漫着清新的草木气息。', 'https://picsum.photos/seed/forest-path/600/400', '自然', '2026-12-05 08:15:00'),
('美食拼盘', '精致摆盘的中西美食拼盘，色彩丰富，令人垂涎欲滴的味觉与视觉盛宴。', 'https://picsum.photos/seed/food-platter/600/400', '美食', '2026-12-04 19:45:00'),
('萌宠猫咪', '一只慵懒的橘猫蜷缩在窗边，享受着午后温暖的阳光，治愈感十足。', 'https://picsum.photos/seed/cute-cat/600/400', '动物', '2026-12-03 15:00:00'),
('抽象艺术', '大胆的色块与流动的线条交织，展现现代抽象艺术的独特魅力与张力。', 'https://picsum.photos/seed/abstract-art/600/400', '艺术', '2026-12-02 10:30:00'),
('星空银河', '远离城市光污染的高原之夜，璀璨银河横跨天际，繁星点点如梦似幻。', 'https://picsum.photos/seed/starry-galaxy/600/400', '自然', '2026-12-01 22:00:00'),
('复古街道', '石板铺就的老街两旁是百年建筑，时光在这里放慢了脚步，充满历史韵味。', 'https://picsum.photos/seed/vintage-street/600/400', '旅行', '2026-11-30 13:20:00');
```

---

## 2026-12-09 新建地点表 sp_poi（后台管理第三个实体）

```sql
USE sp_project;

CREATE TABLE IF NOT EXISTS sp_poi (
  id INT UNSIGNED NOT NULL AUTO_INCREMENT COMMENT '地点主键',
  name VARCHAR(100) NOT NULL COMMENT '地点名称',
  address VARCHAR(200) NOT NULL COMMENT '详细地址',
  category VARCHAR(50) NOT NULL COMMENT '分类：景点/美食/购物/交通/酒店/教育',
  lng DECIMAL(10,6) NOT NULL COMMENT '经度',
  lat DECIMAL(10,6) NOT NULL COMMENT '纬度',
  tel VARCHAR(30) NOT NULL DEFAULT '' COMMENT '联系电话',
  rating DECIMAL(2,1) NOT NULL DEFAULT 0.0 COMMENT '评分',
  create_time DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP COMMENT '创建时间',
  PRIMARY KEY (id),
  KEY idx_sp_poi_category (category)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COMMENT='地点信息表';

INSERT INTO sp_poi (name, address, category, lng, lat, tel, rating, create_time) VALUES
('星海广场', '大连市沙河口区中山路572号', '景点', 121.587900, 38.880700, '0411-88880001', 4.8, '2026-11-20 09:10:00'),
('大连森林动物园', '大连市西岗区迎春路60号', '景点', 121.639800, 38.886300, '0411-88880002', 4.6, '2026-11-21 10:20:00'),
('老虎滩海洋公园', '大连市中山区滨海中路9号', '景点', 121.681200, 38.865700, '0411-88880003', 4.5, '2026-11-22 11:30:00'),
('大连高新万达广场', '大连市甘井子区黄浦路500号', '购物', 121.525600, 38.866900, '0411-88880004', 4.3, '2026-11-23 12:40:00'),
('瑞幸咖啡(泰华大厦店)', '大连市中山区新开路91号', '美食', 121.616667, 38.916929, '0411-88880005', 4.1, '2026-11-24 13:50:00'),
('大福如东海烤鱼', '大连市中山区人民路35号', '美食', 121.629100, 38.921000, '0411-88880006', 4.4, '2026-11-25 14:00:00'),
('大连站', '大连市中山区长江路259号', '交通', 121.628900, 38.924000, '0411-88880007', 4.2, '2026-11-26 15:10:00'),
('大连周水子国际机场', '大连市甘井子区迎客路100号', '交通', 121.538600, 38.965700, '0411-88880008', 4.5, '2026-11-27 16:20:00'),
('大连一方城堡豪华精选酒店', '大连市沙河口区滨海西路600号', '酒店', 121.598000, 38.867000, '0411-88880009', 4.7, '2026-11-28 17:30:00'),
('大连东软信息学院', '大连市甘井子区软件园路8号', '教育', 121.539500, 38.889700, '0411-88880010', 4.6, '2026-11-29 18:40:00');
```


### 2026-12-18 新增用户信息表 sp_user（后台管理“用户信息”实体）

```sql
CREATE TABLE IF NOT EXISTS sp_user (
  id INT UNSIGNED NOT NULL AUTO_INCREMENT COMMENT '用户ID',
  username VARCHAR(50) NOT NULL COMMENT '登录账号',
  nickname VARCHAR(50) NOT NULL DEFAULT '' COMMENT '昵称',
  phone VARCHAR(20) NOT NULL DEFAULT '' COMMENT '手机号',
  password VARCHAR(100) NOT NULL DEFAULT '' COMMENT '登录密码',
  avatar VARCHAR(255) NOT NULL DEFAULT '' COMMENT '头像地址',
  status TINYINT NOT NULL DEFAULT 1 COMMENT '状态：1正常 0禁用',
  create_time DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP COMMENT '注册时间',
  PRIMARY KEY (id),
  UNIQUE KEY uk_sp_username (username)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COMMENT='用户信息表';

INSERT INTO sp_user (username, nickname, phone, password, avatar, status, create_time) VALUES
('supeng', '苏鹏', '13800000001', 'e10adc3949ba59abbe56e057f20f883e', '', 1, '2026-12-01 09:15:00'),
('wangfang', '王芳', '13800000002', 'e10adc3949ba59abbe56e057f20f883e', '', 1, '2026-12-02 10:20:00'),
('lixin', '李鑫', '13800000003', 'e10adc3949ba59abbe56e057f20f883e', '', 1, '2026-12-03 11:05:00'),
('zhangyu', '张宇', '13800000004', 'e10adc3949ba59abbe56e057f20f883e', '', 1, '2026-12-05 14:30:00'),
('liuyang', '刘洋', '13800000005', 'e10adc3949ba59abbe56e057f20f883e', '', 1, '2026-12-07 16:40:00'),
('chenjing', '陈静', '13800000006', 'e10adc3949ba59abbe56e057f20f883e', '', 1, '2026-12-09 08:50:00'),
('zhaolei', '赵磊', '13800000007', 'e10adc3949ba59abbe56e057f20f883e', '', 0, '2026-12-11 19:10:00'),
('sunqi', '孙琦', '13800000008', 'e10adc3949ba59abbe56e057f20f883e', '', 1, '2026-12-13 21:25:00'),
('zhoumin', '周敏', '13800000009', 'e10adc3949ba59abbe56e057f20f883e', '', 1, '2026-12-15 12:35:00');
```

- 说明：密码字段存储的是 MD5 值（示例数据为 123456 的 MD5），仅用于课程演示，不做真实登录校验。
- 同步导出静态快照 frontend/data/sp_user.json，供 GitHub Pages 线上后台演示使用。

---

## 2026-12-18 完整重建脚本（汇总，可直接在新机器执行）

> 说明：以下脚本由 SHOW CREATE TABLE 与实际数据导出，按 sp_news → sp_gallery → sp_poi → sp_user 顺序建表并插入测试数据，执行完即可得到与当前一致的数据库。

```sql
-- ===== 完整重建脚本：在新机器上按顺序执行即可得到本项目的全部表与测试数据 =====
-- 数据库字符集统一 utf8mb4，表名前缀 sp_
CREATE DATABASE IF NOT EXISTS `sp_project` DEFAULT CHARACTER SET utf8mb4 COLLATE utf8mb4_general_ci;
USE `sp_project`;

-- ---------- sp_news ----------
DROP TABLE IF EXISTS `sp_news`;
CREATE TABLE `sp_news` (
  `id` int unsigned NOT NULL AUTO_INCREMENT COMMENT '新闻ID',
  `title` varchar(200) COLLATE utf8mb4_unicode_ci NOT NULL COMMENT '新闻标题',
  `summary` varchar(500) COLLATE utf8mb4_unicode_ci NOT NULL COMMENT '新闻摘要',
  `content` text COLLATE utf8mb4_unicode_ci NOT NULL COMMENT '新闻正文',
  `source` varchar(100) COLLATE utf8mb4_unicode_ci NOT NULL COMMENT '新闻来源',
  `publish_time` datetime NOT NULL COMMENT '发布时间',
  `cover_img` varchar(500) COLLATE utf8mb4_unicode_ci DEFAULT NULL COMMENT '封面图URL',
  PRIMARY KEY (`id`),
  KEY `idx_publish_time` (`publish_time`)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci COMMENT='科技新闻表';

INSERT INTO `sp_news` (`id`, `title`, `summary`, `content`, `source`, `publish_time`, `cover_img`) VALUES
  (1, '苹果发布新一代 M5 芯片：CPU 性能提升 40%，功耗下降 25%', '苹果在新品发布会上正式推出 M5 系列芯片，采用第二代 3nm 工艺，CPU 性能较上代提升 40%，同时功耗降低 25%，将率先搭载于新款 MacBook Pro 与 iMac。', '北京时间 12 月 8 日，苹果公司在线上发布会中正式发布了新一代 M5 系列芯片。该芯片基于台积电第二代 3nm 工艺打造，CPU 部分由 12 核心组成（6 性能核 + 6 能效核），相比 M4 单核性能提升约 40%，多核性能提升 30%。GPU 部分升级为 16 核，支持硬件光追。M5 还内置了新一代 16 核神经网络引擎，AI 算力达到每秒 38 万亿次运算。续航方面，得益于能效核改进与新的电源管理设计，整机功耗较上代下降 25%。新款 M5 将率先搭载于 14 英寸与 16 英寸 MacBook Pro 及 iMac，下月起正式发售。', '苹果官网', '2026-12-08 10:30:00', ''),
  (2, 'OpenAI 正式推出 GPT-6 多模态大模型：支持实时视频理解', 'OpenAI 发布 GPT-6 大模型，原生支持文本、图像、音频与实时视频理解，推理速度提升 3 倍，在多项基准测试中刷新纪录。', 'OpenAI 于 12 月 7 日宣布推出下一代大模型 GPT-6。该模型在多模态能力上实现重大突破，原生支持文本、图像、音频以及实时视频流的理解与生成。官方称 GPT-6 的推理速度较 GPT-4o 提升 3 倍，上下文窗口扩展至 100 万 tokens。在 MMLU、HumanEval 等学术基准测试中，GPT-6 均取得最高分。此外，模型新增了长视频分析能力，可一次性处理 1 小时以上的视频内容。OpenAI 表示 GPT-6 已通过 API 向 Plus 与企业用户开放，开发者可在平台直接调用。', '36氪', '2026-12-07 21:15:00', ''),
  (3, '华为 Mate 70 系列销量突破 1000 万台，创系列历史新高', '华为官方宣布 Mate 70 系列上市六周全球销量突破 1000 万台，成为该系列有史以来销量最快破千万的机型。', '华为终端官方 12 月 6 日发布的数据显示，Mate 70 系列自 10 月 22 日开售以来，全球累计销量已突破 1000 万台，仅用时六周，创下 Mate 系列历史最快纪录。其中 Mate 70 Pro 与 Mate 70 Pro+ 占据了约七成销量。分析认为，麒麟 9100 芯片的强劲性能与全新鸿蒙 5.0 系统体验是销量增长的核心驱动力，后置可变光圈镜头与第二代玄武框架也获得用户好评。华为表示将持续提升产能，保障市场供应。', '第一财经', '2026-12-06 18:45:00', ''),
  (4, '特斯拉向北美用户推送 FSD V13：端到端模型全面升级', '特斯拉开始向北美车主推送 FSD V13 版本，采用全新端到端神经网络，城市道路与高速通行能力进一步提升。', '特斯拉 12 月 5 日起向北美地区 FSD 订阅用户分批推送 V13 版本软件更新。新版本引入了全新的端到端神经网络架构，将感知、预测与规划整合到单一模型中，官方称城市道路接管率降低 40%。在高速场景下，V13 提升了车道变换决策与汇入匝道的流畅度，并优化了雨天与夜间的视觉识别能力。特斯拉表示后续将逐步开放给欧洲与亚太地区用户，中国市场预计将于明年一季度启动测试。', '雷锋网', '2026-12-05 09:20:00', ''),
  (5, '英伟达发布 RTX 5090 显卡：单精度算力达 100 TFLOPS', '英伟达在 GTC 大会上发布旗舰显卡 RTX 5090，采用 Blackwell 架构，单精度浮点算力突破 100 TFLOPS，AI 性能提升 3 倍。', '英伟达在 12 月 4 日的 GTC 大会上正式发布面向消费级市场的旗舰显卡 GeForce RTX 5090。该卡基于 Blackwell 架构，搭载 32GB GDDR7 显存，显存位宽 512-bit。单精度浮点算力达到 100 TFLOPS，FP8 AI 算力突破 2000 TFLOPS，较上代 RTX 4090 提升约 3 倍。RTX 5090 还支持新一代 DLSS 4 多帧生成技术，可在 4K 分辨率下将游戏帧率提升至 4 倍。官方建议零售价为 1999 美元，将于本月底上市。', '中关村在线', '2026-12-04 14:00:00', ''),
  (6, '中国科学家实现 1024 量子比特纠缠，刷新世界纪录', '中国科学技术大学研究团队成功实现 1024 个超导量子比特的真纠缠，再次刷新量子计算领域世界纪录。', '由中国科学技术大学潘建伟、朱晓波团队领衔的研究小组 12 月 2 日在国际顶级期刊发表论文，宣布成功实现 1024 个超导量子比特的真纠缠态制备与验证。这一成果将此前的纪录大幅提升，标志着我国在超导量子计算领域继续保持国际领先地位。实验中，研究团队通过高精度的量子调控与纠错技术，有效抑制了比特间的串扰与退相干。专家表示，这一突破为未来实现可容错通用量子计算奠定了重要基础，有望在药物模拟、密码破译等领域发挥关键作用。', '新华网', '2026-12-02 16:30:00', ''),
  (7, 'SpaceX 星舰完成第七次试飞：助推器与飞船同时回收成功', 'SpaceX 星舰完成第七次综合飞行测试，超重型助推器与飞船均成功返回发射塔架捕获，全流程回收技术取得历史性突破。', '美东时间 11 月 30 日，SpaceX 在得州星舰基地发射星舰进行第七次综合飞行测试。本次飞行中，超重型助推器 B11 与飞船 S30 均顺利完成点火、分离与受控返回，并由发射塔架的机械臂成功捕获，实现助推器与飞船同时回收。整个飞行持续约 65 分钟，飞船完成了亚轨道飞行并溅落在预定海域。马斯克在社交媒体上表示，这是星舰项目的一个重大里程碑，为未来月球与火星任务铺平了道路。下一次试飞预计将尝试飞船的在轨推进剂加注。', '澎湃新闻', '2026-11-30 10:00:00', ''),
  (8, '谷歌发布 Gemini 3 大模型：长上下文支持 200 万 tokens', '谷歌发布下一代大模型 Gemini 3，原生支持 200 万 tokens 长上下文，多模态理解能力全面增强，面向开发者开放。', '谷歌 11 月 28 日在开发者大会上发布了下一代旗舰大模型 Gemini 3。新版本原生支持 200 万 tokens 的超长上下文窗口，可一次性处理数百万字的文档或数小时的音视频内容。多模态方面，Gemini 3 增强了对复杂图表、公式与代码的理解能力，数学推理基准成绩提升显著。谷歌同时推出了轻量化版本 Gemini 3 Flash，延迟降低 50%。Gemini 3 已通过 Google AI Studio 与 Vertex AI 向开发者开放，并将深度集成到搜索、Workspace 与安卓系统中。', '机器之心', '2026-11-28 11:40:00', ''),
  (9, '小米 SU7 Ultra 量产版正式上市：零百加速 1.98 秒', '小米汽车正式发布 SU7 Ultra 量产版，搭载四电机驱动系统，零百加速 1.98 秒，售价 52.99 万元起。', '小米汽车 11 月 25 日在北京举行发布会，正式推出 SU7 Ultra 量产版。新车搭载四电机四驱系统，综合最大功率超过 1500 马力，最大扭矩 1900 牛米，零百公里加速仅需 1.98 秒，最高时速 350 公里每小时。电池方面采用 150 千瓦时麒麟电池，CLTC 续航达到 800 公里，并支持 800V 高压快充。SU7 Ultra 还配备了小米自研的智能驾驶系统与全栈自研座舱芯片，售价 52.99 万元起，将于 12 月启动交付。雷军表示，SU7 Ultra 的目标是在性能上对标顶级超跑。', '汽车之家', '2026-11-25 20:00:00', ''),
  (10, 'NASA 公布阿尔忒弥斯 III 登月名单：将送首位女性登月', 'NASA 公布阿尔忒弥斯 III 任务乘组名单，将把首位女性与首位有色人种宇航员送上月球表面，计划 2027 年实施。', '美国国家航空航天局 11 月 20 日公布了阿尔忒弥斯 III 载人登月任务的乘组名单。此次任务将把 4 名宇航员送往月球，其中 2 人将踏上月面，包括历史上首位登月的女性宇航员与首位有色人种宇航员。任务计划于 2027 年在月球南极区域着陆，宇航员将开展为期一周的科学考察，采集月球土壤与岩石样本。阿尔忒弥斯 III 将使用太空发射系统火箭与猎户座飞船，月面着陆器由蓝色起源公司研制。NASA 局长表示，这标志着人类重返月球计划进入关键实施阶段。', '央视新闻', '2026-11-20 09:00:00', '');

-- ---------- sp_gallery ----------
DROP TABLE IF EXISTS `sp_gallery`;
CREATE TABLE `sp_gallery` (
  `id` int unsigned NOT NULL AUTO_INCREMENT COMMENT '图文ID',
  `title` varchar(200) COLLATE utf8mb4_unicode_ci NOT NULL COMMENT '标题',
  `description` varchar(500) COLLATE utf8mb4_unicode_ci NOT NULL COMMENT '描述',
  `img_url` varchar(500) COLLATE utf8mb4_unicode_ci NOT NULL COMMENT '图片地址',
  `category` varchar(50) COLLATE utf8mb4_unicode_ci NOT NULL COMMENT '分类',
  `create_time` datetime NOT NULL COMMENT '创建时间',
  PRIMARY KEY (`id`),
  KEY `idx_category` (`category`)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci COMMENT='图文列表表';

INSERT INTO `sp_gallery` (`id`, `title`, `description`, `img_url`, `category`, `create_time`) VALUES
  (1, '未来科技城市', '夜幕下的未来都市，霓虹灯光与飞行汽车交织，展现科技与城市生活的融合之美。', 'https://picsum.photos/seed/tech-city/600/400', '科技', '2026-12-09 09:00:00'),
  (2, '雪山日出', '清晨第一缕阳光洒在雪峰之巅，云海翻涌，宁静而壮阔的自然奇观。', 'https://picsum.photos/seed/snow-mountain/600/400', '自然', '2026-12-08 14:30:00'),
  (3, '海滨日落', '金色夕阳缓缓沉入海平面，波光粼粼，沙滩上留下长长的影子。', 'https://picsum.photos/seed/beach-sunset/600/400', '旅行', '2026-12-07 18:20:00'),
  (4, '城市天际线', '现代摩天大楼群拔地而起，玻璃幕墙倒映着天空，彰显城市的蓬勃发展。', 'https://picsum.photos/seed/city-skyline/600/400', '建筑', '2026-12-06 11:00:00'),
  (5, '森林小径', '阳光透过茂密的树叶洒落在林间小道，空气中弥漫着清新的草木气息。', 'https://picsum.photos/seed/forest-path/600/400', '自然', '2026-12-05 08:15:00'),
  (6, '美食拼盘', '精致摆盘的中西美食拼盘，色彩丰富，令人垂涎欲滴的味觉与视觉盛宴。', 'https://picsum.photos/seed/food-platter/600/400', '美食', '2026-12-04 19:45:00'),
  (7, '萌宠猫咪', '一只慵懒的橘猫蜷缩在窗边，享受着午后温暖的阳光，治愈感十足。', 'https://picsum.photos/seed/cute-cat/600/400', '动物', '2026-12-03 15:00:00'),
  (8, '抽象艺术', '大胆的色块与流动的线条交织，展现现代抽象艺术的独特魅力与张力。', 'https://picsum.photos/seed/abstract-art/600/400', '艺术', '2026-12-02 10:30:00'),
  (9, '星空银河', '远离城市光污染的高原之夜，璀璨银河横跨天际，繁星点点如梦似幻。', 'https://picsum.photos/seed/starry-galaxy/600/400', '自然', '2026-12-01 22:00:00'),
  (10, '复古街道', '石板铺就的老街两旁是百年建筑，时光在这里放慢了脚步，充满历史韵味。', 'https://picsum.photos/seed/vintage-street/600/400', '旅行', '2026-11-30 13:20:00');

-- ---------- sp_poi ----------
DROP TABLE IF EXISTS `sp_poi`;
CREATE TABLE `sp_poi` (
  `id` int unsigned NOT NULL AUTO_INCREMENT COMMENT '地点主键',
  `name` varchar(100) NOT NULL COMMENT '地点名称',
  `address` varchar(200) NOT NULL COMMENT '详细地址',
  `category` varchar(50) NOT NULL COMMENT '分类：景点/美食/购物/交通/酒店/教育',
  `lng` decimal(10,6) NOT NULL COMMENT '经度',
  `lat` decimal(10,6) NOT NULL COMMENT '纬度',
  `tel` varchar(30) NOT NULL DEFAULT '' COMMENT '联系电话',
  `rating` decimal(2,1) NOT NULL DEFAULT '0.0' COMMENT '评分',
  `create_time` datetime NOT NULL DEFAULT CURRENT_TIMESTAMP COMMENT '创建时间',
  PRIMARY KEY (`id`),
  KEY `idx_sp_poi_category` (`category`)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_0900_ai_ci COMMENT='地点信息表';

INSERT INTO `sp_poi` (`id`, `name`, `address`, `category`, `lng`, `lat`, `tel`, `rating`, `create_time`) VALUES
  (1, '星海广场', '大连市沙河口区中山路572号', '景点', '121.587900', '38.880700', '0411-88880001', '4.8', '2026-11-20 09:10:00'),
  (2, '大连森林动物园', '大连市西岗区迎春路60号', '景点', '121.639800', '38.886300', '0411-88880002', '4.6', '2026-11-21 10:20:00'),
  (3, '老虎滩海洋公园', '大连市中山区滨海中路9号', '景点', '121.681200', '38.865700', '0411-88880003', '4.5', '2026-11-22 11:30:00'),
  (4, '大连高新万达广场', '大连市甘井子区黄浦路500号', '购物', '121.525600', '38.866900', '0411-88880004', '4.3', '2026-11-23 12:40:00'),
  (5, '瑞幸咖啡(泰华大厦店)', '大连市中山区新开路91号', '美食', '121.616667', '38.916929', '0411-88880005', '4.1', '2026-11-24 13:50:00'),
  (6, '大福如东海烤鱼', '大连市中山区人民路35号', '美食', '121.629100', '38.921000', '0411-88880006', '4.4', '2026-11-25 14:00:00'),
  (7, '大连站', '大连市中山区长江路259号', '交通', '121.628900', '38.924000', '0411-88880007', '4.2', '2026-11-26 15:10:00'),
  (8, '大连周水子国际机场', '大连市甘井子区迎客路100号', '交通', '121.538600', '38.965700', '0411-88880008', '4.5', '2026-11-27 16:20:00'),
  (10, '大连东软信息学院', '大连市甘井子区软件园路8号', '教育', '121.539500', '38.889700', '0411-88880010', '4.6', '2026-11-29 18:40:00'),
  (13, '大连北站', '大连市甘井子区南关岭街道华北路 666 号', '火车站（或 “交通设施服务”）', '121.607299', '39.016710', '13265854895', '4.5', '2026-12-18 14:45:12');

-- ---------- sp_user ----------
DROP TABLE IF EXISTS `sp_user`;
CREATE TABLE `sp_user` (
  `id` int unsigned NOT NULL AUTO_INCREMENT COMMENT '用户ID',
  `username` varchar(50) NOT NULL COMMENT '登录账号',
  `nickname` varchar(50) NOT NULL DEFAULT '' COMMENT '昵称',
  `phone` varchar(20) NOT NULL DEFAULT '' COMMENT '手机号',
  `password` varchar(100) NOT NULL DEFAULT '' COMMENT '登录密码',
  `avatar` varchar(255) NOT NULL DEFAULT '' COMMENT '头像地址',
  `status` tinyint NOT NULL DEFAULT '1' COMMENT '状态：1正常 0禁用',
  `create_time` datetime NOT NULL DEFAULT CURRENT_TIMESTAMP COMMENT '注册时间',
  PRIMARY KEY (`id`),
  UNIQUE KEY `uk_sp_username` (`username`)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_0900_ai_ci COMMENT='用户信息表';

INSERT INTO `sp_user` (`id`, `username`, `nickname`, `phone`, `password`, `avatar`, `status`, `create_time`) VALUES
  (1, 'supeng', '苏鹏', '13800000001', 'e10adc3949ba59abbe56e057f20f883e', '', 1, '2026-12-01 09:15:00'),
  (2, 'wangfang', '王芳', '13800000002', 'e10adc3949ba59abbe56e057f20f883e', '', 1, '2026-12-02 10:20:00'),
  (3, 'lixin', '李鑫', '13800000003', 'e10adc3949ba59abbe56e057f20f883e', '', 1, '2026-12-03 11:05:00'),
  (4, 'zhangyu', '张宇', '13800000004', 'e10adc3949ba59abbe56e057f20f883e', '', 1, '2026-12-05 14:30:00'),
  (5, 'liuyang', '刘洋', '13800000005', 'e10adc3949ba59abbe56e057f20f883e', '', 1, '2026-12-07 16:40:00'),
  (6, 'chenjing', '陈静', '13800000006', 'e10adc3949ba59abbe56e057f20f883e', '', 1, '2026-12-09 08:50:00'),
  (7, 'zhaolei', '赵磊', '13800000007', 'e10adc3949ba59abbe56e057f20f883e', '', 0, '2026-12-11 19:10:00'),
  (8, 'sunqi', '孙琦', '13800000008', 'e10adc3949ba59abbe56e057f20f883e', '', 1, '2026-12-13 21:25:00'),
  (9, 'zhoumin', '周敏', '13800000009', 'e10adc3949ba59abbe56e057f20f883e', '', 1, '2026-12-15 12:35:00');

```

