# 启航招生 · 功能与开发清单

> 与 DESIGN.md 配套使用。本文件约定功能范围、路由与落地顺序。
> 交给 AI 时，把本文件与 DESIGN.md 一起复制。

---

## 一、产品边界

| 做 | 不做 |
|---|---|
| 课程 / 机构 / 资讯展示 | 价格、评分、评论 |
| 免费咨询留资 | 登录 / 注册 / 用户中心 |
| SEO（meta、结构化数据） | 购物车 / 支付 |
| 机构入驻说明与商务对接 | 对外代理招募页（`/agent` 回首页） |
| 搜索关键词追踪（sessionStorage） | 后台管理（本期不做） |

数据阶段：前端模拟数据 `app/data/*.js`，后续再接 API。

---

## 二、路由清单

| 路由 | 页面 | 状态 |
|---|---|---|
| `/` | 首页 | 完成 |
| `/courses` | 课程列表 | 完成 |
| `/course/:id` | 课程详情 | 完成 |
| `/schools` | 机构列表 | 完成 |
| `/school/:id` | 机构详情 | 完成 |
| `/news` | 资讯列表 | 完成 |
| `/article/:id` | 文章详情 | 完成 |
| `/partner` | 机构入驻 | 完成 |
| `/about` | 平台介绍 | 完成 |
| `/certificate` | 证书查询指引 | 完成 |
| `/feedback` | 投诉建议 | 完成 |
| `/agent` | 代理招募（禁止对外） | 重定向首页 |
| 任意未匹配 | 404 `error.vue` | 完成 |

---

## 三、公共组件

| 组件 | 说明 |
|---|---|
| `AppHeader` | 吸顶导航、品类下拉、搜索 |
| `AppFooter` | 深蓝底，关于 / 服务 / 合作 / 联系 |
| `AppLogo` | 品牌标识 |
| `ConsultModal` | 全站咨询留资弹窗（上半部分萌萌形象，仅手机号 + 意向课程） |
| `ConsultFloat` | 右下角萌萌形象悬浮入口（点击打开弹窗） |
| `ConsultMascot` | 咨询小助手形象 |
| `CourseCard` / `SchoolCard` / `NewsCard` | 列表卡片 |
| `CourseFilter` / `CoursePagination` / Aside | 列表筛选与侧栏 |

---

## 四、首页板块（顺序）

1. Hero 轮播 + 品类入口 + 热门主题  
2. 金刚区品类（HomeCategories）  
3. 热门课程（HomeCourses）  
4. 推荐机构（HomeSchools）  
5. 机构入驻 CTA（HomePartner）  
6. 资讯中心（HomeNews）  
7. 信任背书（HomeTrust）  

---

## 五、咨询与线索

### 前端

| 模块 | 路径 |
|---|---|
| 弹窗 | `components/consult/ConsultModal.vue` |
| 开关 | `composables/useConsult.js` |
| 提交 | `composables/useLeadSubmit.js` → `POST /api/leads` |
| 搜索词 | `composables/useSearchKeyword.js` + `plugins/search-keyword.client.js` |

- 手机号：`/^1[3-9]\d{9}$/`
- 关键词捕获规则：见 DESIGN.md「搜索引擎关键词追踪」；存 `sessionStorage`，有效期 30 分钟
- `/feedback` 投诉建议暂为前端本地模拟，不走线索接口

### 线索 API 契约（前后端共用，勿改字段名）

`POST /api/leads` 请求体：

| 字段 | 类型 | 必填 | 说明 |
|---|---|---|---|
| `phone` | string | 是 | 11 位手机号 |
| `course` | string | 是 | 意向课程 |
| `source_page` | string | 是 | 来源路径，如 `/course/1` |
| `search_keyword` | string | 否 | 搜索引擎关键词 |
| `referrer` | string | 否 | `document.referrer` |
| `submitted_at` | string | 是 | 提交时间（本地格式化） |

成功响应：`{ ok: true, id: string }`

### 阶段说明

| 阶段 | 内容 |
|---|---|
| 当前（前端） | 校验 + `POST /api/leads`；占位路由写入 `.data/leads.json`（已 gitignore） |
| 后台管理（另期） | 正式存储、列表/跟进；消费同一契约；可迁移 `.data/leads.json` |
| 企微通知（后台） | 企业微信群机器人；**不在前端实现** |

---

## 六、推荐落地顺序（已完成可勾）

1. [x] 主题 Token + `main.css` + AppHeader / AppFooter / AppLogo  
2. [x] ConsultModal + useConsult  
3. [x] 模拟数据 courses / schools / news  
4. [x] 首页全板块  
5. [x] 课程列表 / 详情  
6. [x] 机构列表 / 详情  
7. [x] 资讯列表 / 文章详情  
8. [x] 机构入驻  
9. [x] 404、平台介绍、证书查询、投诉建议  
10. [x] 前端线索提交流程 + `/api/leads` 占位（企微 / 正式存储 → 后台）  
11. [ ] 后台管理（另期：同一线索契约 + `.data` 迁移 + 企微通知）  

---

## 七、技术约定

- Nuxt 4 + Vue 3 + JavaScript（业务代码优先 `.js` / `.vue`）
- Tailwind CSS + Nuxt UI + Lucide 图标
- 组件目录可分子目录，`nuxt.config` 使用 `pathPrefix: false`
- 每个页面唯一 `h1`，调用 `useSeoMeta`
- 禁止事项与视觉规范以 DESIGN.md 为准
