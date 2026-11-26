# JYHD 后端接口系统开发提示词

## 一、项目信息

| 项 | 内容 |
|---|---|
| 项目名 | jyhd |
| 平台名 | 优进招生 |
| 技术栈 | NestJS + TypeScript + MySQL 8.0 + TypeORM + Redis |
| 定位 | 代理招生展示平台，无前台用户系统，无登录注册，无评论，无价格 |
| 核心目标 | 展示课程与机构，收集咨询线索，SEO 优先 |

## 二、已有环境

- NestJS 项目已创建，端口 3001，全局前缀 /api
- 已安装依赖：
  - @nestjs/typeorm typeorm mysql2
  - @nestjs/cache-manager cache-manager
  - class-validator class-transformer
  - @nestjs/jwt @nestjs/passport passport passport-jwt bcrypt
  - multer @nestjs/platform-express ali-oss
  - @nestjs/swagger swagger-ui-express
  - @nestjs/config @nestjs/mapped-types @nestjs/throttler
- 已有公共模块：
  - src/common/interceptors/response.interceptor.ts（响应拦截器，统一包装返回格式）
  - src/common/filters/http-exception.filter.ts（全局异常过滤器）

## 三、统一响应格式

所有接口统一返回：

```json
{
  "code": 0,
  "message": "success",
  "data": { ... }
}
```

- code = 0 表示成功
- code = 400/401/404/500 表示错误
- 分页格式：

```json
{
  "code": 0,
  "data": {
    "list": [...],
    "total": 128,
    "page": 1,
    "pageSize": 12
  }
}
```

## 四、数据库设计

### 1. 机构表 schools

| 字段 | 类型 | 说明 |
|---|---|---|
| id | BIGINT | 主键，自增 |
| name | VARCHAR(100) | 机构名称 |
| logo | VARCHAR(255) | Logo URL |
| category | VARCHAR(50) | 机构类型 |
| verified | TINYINT | 是否已认证 |
| course_count | INT | 在招课程数 |
| main_tags | VARCHAR(255) | 主营方向，逗号分隔 |
| description | TEXT | 机构简介 |
| phone | VARCHAR(20) | 联系电话 |
| email | VARCHAR(100) | 邮箱 |
| address | VARCHAR(255) | 地址 |
| business_hours | VARCHAR(100) | 营业时间 |
| founded_year | INT | 成立年份 |
| student_count | INT | 累计学员数 |
| created_at | DATETIME | 创建时间 |
| updated_at | DATETIME | 更新时间 |
| deleted_at | DATETIME | 软删除 |

索引：category, deleted_at

### 2. 课程表 courses

| 字段 | 类型 | 说明 |
|---|---|---|
| id | BIGINT | 主键 |
| title | VARCHAR(200) | 课程标题 |
| school_id | BIGINT | 所属机构 ID |
| category | VARCHAR(50) | 课程类型 |
| region | VARCHAR(50) | 地区 |
| mode | VARCHAR(20) | 上课形式 |
| students | INT | 已报名人数 |
| cover | VARCHAR(255) | 封面图 URL |
| description | TEXT | 课程描述 |
| target_audience | TEXT | 适合人群 |
| syllabus | JSON | 课程大纲 |
| teachers | JSON | 师资介绍 |
| created_at | DATETIME | 创建时间 |
| updated_at | DATETIME | 更新时间 |
| deleted_at | DATETIME | 软删除 |

索引：school_id, category, region, mode, deleted_at

### 3. 线索表 leads（核心）

| 字段 | 类型 | 说明 |
|---|---|---|
| id | BIGINT | 主键 |
| phone | VARCHAR(20) | 手机号 |
| course | VARCHAR(200) | 意向课程 |
| source_page | VARCHAR(255) | 来源页面路径 |
| source_title | VARCHAR(255) | 来源页面标题（人类可读） |
| source_type | VARCHAR(20) | 来源页面类型 |
| search_keyword | VARCHAR(100) | 搜索关键词 |
| referrer | VARCHAR(500) | 完整来源 URL |
| submitted_at | DATETIME | 提交时间 |
| status | VARCHAR(20) | 状态：待跟进/已联系/已报名/已流失 |
| created_at | DATETIME | 创建时间 |
| updated_at | DATETIME | 更新时间 |

索引：phone, submitted_at, status

### 4. 文章表 articles

| 字段 | 类型 | 说明 |
|---|---|---|
| id | BIGINT | 主键 |
| title | VARCHAR(200) | 标题 |
| category | VARCHAR(50) | 分类 |
| summary | VARCHAR(500) | 摘要 |
| content | TEXT | 正文（富文本 HTML） |
| cover | VARCHAR(255) | 缩略图 URL |
| views | INT | 阅读量 |
| published_at | DATETIME | 发布时间 |
| created_at | DATETIME | 创建时间 |
| updated_at | DATETIME | 更新时间 |
| deleted_at | DATETIME | 软删除 |

索引：category, published_at, deleted_at

### 5. 轮播图表 banners

| 字段 | 类型 | 说明 |
|---|---|---|
| id | BIGINT | 主键 |
| title | VARCHAR(200) | 标题 |
| subtitle | VARCHAR(500) | 副标题 |
| image | VARCHAR(255) | 背景图 URL |
| tag_left | VARCHAR(50) | 左上角标签 |
| tag_right | VARCHAR(50) | 右上角标签 |
| button_text | VARCHAR(50) | 按钮文字 |
| link | VARCHAR(255) | 跳转链接 |
| sort | INT | 排序 |
| enabled | TINYINT | 是否启用 |
| created_at | DATETIME | 创建时间 |
| updated_at | DATETIME | 更新时间 |

### 6. 管理员表 admins

| 字段 | 类型 | 说明 |
|---|---|---|
| id | BIGINT | 主键 |
| username | VARCHAR(50) | 用户名 |
| password | VARCHAR(255) | 密码（bcrypt 加密） |
| created_at | DATETIME | 创建时间 |

## 五、模块划分

每个模块包含：

```
modules/xxx/
├── xxx.module.ts
├── xxx.controller.ts        ← 前台接口（公开）
├── xxx.admin.controller.ts  ← 后台接口（需认证）
├── xxx.service.ts
├── xxx.entity.ts
└── dto/
```

模块列表：

1. SchoolsModule
2. CoursesModule
3. LeadsModule（核心）
4. ArticlesModule
5. BannersModule
6. OssModule
7. AdminModule
8. NotifyModule

## 六、接口清单

### 公开接口（无需认证）

| 方法 | 路径 | 说明 |
|---|---|---|
| GET | /api/schools | 机构列表，支持 category, region, page, pageSize |
| GET | /api/schools/:id | 机构详情 |
| GET | /api/courses | 课程列表，支持 category, region, mode, schoolId, page |
| GET | /api/courses/:id | 课程详情 |
| GET | /api/articles | 文章列表，支持 category, page |
| GET | /api/articles/:id | 文章详情 |
| GET | /api/banners | 轮播图列表 |
| POST | /api/leads | 提交咨询线索（核心） |

### 后台管理接口（需 JWT 认证）

| 方法 | 路径 | 说明 |
|---|---|---|
| POST | /api/admin/login | 管理员登录 |
| GET | /api/admin/leads | 线索列表 |
| PATCH | /api/admin/leads/:id | 更新线索状态 |
| POST | /api/admin/schools | 新增机构 |
| PUT | /api/admin/schools/:id | 编辑机构 |
| DELETE | /api/admin/schools/:id | 删除机构 |
| POST | /api/admin/courses | 新增课程 |
| PUT | /api/admin/courses/:id | 编辑课程 |
| DELETE | /api/admin/courses/:id | 删除课程 |
| POST | /api/admin/articles | 新增文章 |
| PUT | /api/admin/articles/:id | 编辑文章 |
| DELETE | /api/admin/articles/:id | 删除文章 |
| POST | /api/admin/banners | 新增轮播图 |
| PUT | /api/admin/banners/:id | 编辑轮播图 |
| DELETE | /api/admin/banners/:id | 删除轮播图 |
| POST | /api/admin/upload/image | 上传图片到 OSS |
| GET | /api/admin/stats | 数据统计 |

### POST /api/leads 详细说明

请求体：

```json
{
  "phone": "13800138000",
  "course": "2026年成人高考专升本全程班",
  "source_page": "/course/qihang-chengkao-1",
  "source_title": "2026年成人高考专升本全程班",
  "source_type": "course",
  "search_keyword": "成考报名",
  "referrer": "https://www.baidu.com/s?wd=成考报名"
}
```

字段说明：

- source_page：页面路径（技术排查用）
- source_title：页面标题（人类可读）
- source_type：页面类型，取值 course / school / article / list / home

处理流程：

1. 校验手机号格式（/^1[3-9]\d{9}$/）
2. 校验意向课程非空
3. 写入 leads 表，submitted_at 为当前时间，status 默认“待跟进”
4. 组装企业微信通知
5. 调用企业微信 Webhook
6. 返回成功

## 七、企业微信通知

### 通知格式

```
【新线索】优进招生
手机号：138****8888
意向课程：2026年成人高考专升本全程班
来源页面：2026年成人高考专升本全程班（课程详情页）
搜索关键词：成考报名
提交时间：2026-09-29 14:32
```

### 字段处理规则

| 字段 | 规则 |
|---|---|
| 手机号 | 中间四位打码，如 138****8888 |
| 来源页面 | 用 source_title + 类型中文，如“启航教育（机构详情页）” |
| 搜索关键词 | 为空时显示“直接访问” |
| 提交时间 | 格式 YYYY-MM-DD HH:mm |

### 页面类型映射

| source_type | 中文 |
|---|---|
| course | 课程详情页 |
| school | 机构详情页 |
| article | 文章详情页 |
| list | 课程列表页 |
| home | 首页 |
| 其他 | 其他页面 |

## 八、认证设计

- 后台管理接口用 JWT 认证
- 登录接口 POST /api/admin/login，传 username 和 password
- 验证通过返回 token
- 前端请求带 Authorization: Bearer <token>
- 用 JwtAuthGuard 统一校验
- 管理员初始账号从 .env 读取：ADMIN_USERNAME, ADMIN_PASSWORD
- 密码用 bcrypt 加密存储

## 九、OSS 上传

阿里云 OSS 配置从 .env 读取：

```
OSS_REGION=oss-cn-beijing
OSS_BUCKET=youjin-edu-oss
OSS_ACCESS_KEY_ID=
OSS_ACCESS_KEY_SECRET=
```

上传接口：POST /api/admin/upload/image

- 用 FileInterceptor 接收 file 字段
- 支持 folder 参数（默认 articles）
- 返回 URL

## 十、环境变量

```
PORT=3001
NODE_ENV=development
OBSERVE_TELEMETRY_DISABLED=true

DB_HOST=localhost
DB_PORT=3306
DB_USER=replace-with-database-user
DB_PASSWORD=replace-with-database-password
DB_NAME=jyqd

REDIS_HOST=localhost
REDIS_PORT=6379

JWT_SECRET=
JWT_EXPIRES_IN=7d

OSS_REGION=oss-cn-beijing
OSS_BUCKET=youjin-edu-oss
OSS_ACCESS_KEY_ID=
OSS_ACCESS_KEY_SECRET=

WECOM_WEBHOOK_URL=

ADMIN_USERNAME=replace-with-a-unique-admin-name
ADMIN_PASSWORD=replace-with-a-strong-unique-password
```

## 十一、公共模块

### 响应拦截器

已实现，src/common/interceptors/response.interceptor.ts

### 异常过滤器

已实现，src/common/filters/http-exception.filter.ts

### 分页工具

需要实现 src/common/utils/pagination.ts，接收 page 和 pageSize，返回 skip 和 take。

### JWT 守卫

需要实现 src/common/guards/jwt-auth.guard.ts

## 十二、开发顺序

1. 配置 TypeORM 连接 MySQL，注册 ConfigModule
2. 实现 Schools 模块（entity + service + 前台 controller + 后台 controller）
3. 实现 Courses 模块
4. 实现 Leads 模块（含企业微信通知）
5. 实现 Articles 模块
6. 实现 Banners 模块
7. 实现 Oss 模块
8. 实现 Admin 模块（登录 + JWT 守卫）
9. 实现数据统计接口
10. 配置 Swagger 文档

## 十三、注意事项

- 所有表加软删除字段 deleted_at，查询时默认过滤已删除数据
- 所有列表接口支持分页，默认 page=1，pageSize=12，最大 50
- 所有接口返回统一格式，拦截器已处理
- 手机号中间四位打码后再推送企业微信
- 密码用 bcrypt 加密
- 不要实现任何与价格、支付、前台登录、注册、评论、代理招募相关的接口
- 不要实现前台用户系统
- 环境变量用 .env 管理，不要硬编码
- 每个模块都要有 entity、service、前台 controller、后台 controller、module、dto

## 十四、输出格式

每实现一个模块，请输出：

1. 完整的 entity 文件
2. 完整的 service 文件
3. 完整的前台 controller
4. 完整的后台 controller
5. 完整的 module 文件
6. 需要的 DTO 文件
7. 在 app.module.ts 中的注册方式

请从第 1 步开始：配置 TypeORM 连接 MySQL。