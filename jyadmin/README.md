# jyadmin · 后台管理系统开发提示词

## 一、项目信息

| 项 | 内容 |
|---|---|
| 项目名 | jyadmin |
| 平台名 | 优进招生 · 后台管理系统 |
| 技术栈 | Vue 3 + Vite + JavaScript + Vue Router 4 + Pinia + Element Plus + Tailwind CSS |
| 定位 | 优进招生平台的后台管理系统，供平台运营人员使用 |
| 用户 | 平台运营、招生顾问、管理员（需登录） |
| 核心目标 | 管理机构、课程、线索、文章、轮播图，查看数据统计 |
| 后端接口 | NestJS + MySQL，接口前缀 /api |
| 后端地址 | http://localhost:3001 |

## 二、项目与后端的关系

- jyadmin 独立项目，不与前台 jyqd 混在一起
- 所有数据通过后端 API 获取
- 后端接口前缀：/api
- 开发环境通过 Vite proxy 代理到 http://localhost:3001

## 三、技术栈确认

| 层级 | 选型 |
|---|---|
| 框架 | Vue 3 + Vite |
| 语言 | JavaScript |
| 路由 | Vue Router 4 |
| 状态管理 | Pinia |
| UI 组件库 | Element Plus |
| 样式 | Tailwind CSS |
| HTTP 请求 | Axios |
| 图表 | ECharts |
| 富文本 | Tiptap |
| 时间处理 | dayjs |
| 表格导出 | xlsx |
| 图标 | Element Plus 自带 + Lucide |

## 四、设计规范

### 色彩

| 名称 | 色值 | 用途 |
|---|---|---|
| 品牌深蓝 | #1B3A5C | 侧边栏、主按钮、标题 |
| 品牌深蓝（深） | #16304C | 按钮悬浮 |
| 品牌金 | #C9A961 | 关键数字、认证标识 |
| 标题黑 | #0F172A | 一级标题、卡片标题 |
| 正文灰 | #475569 | 正文、表格内容 |
| 辅助灰 | #94A3B8 | 辅助信息 |
| 分割线 | #E2E8F0 | 卡片边框 |
| 页面底 | #F8FAFC | 主内容区背景 |
| 卡片白 | #FFFFFF | 卡片背景 |
| 成功绿 | #10B981 | 已通过、成功状态 |
| 警告橙 | #F59E0B | 待处理 |
| 错误红 | #EF4444 | 错误提示、删除 |

### 字号

| 名称 | 字号 | 字重 | 用途 |
|---|---|---|---|
| 页面标题 | 24px | 600 | 页面主标题 |
| 卡片标题 | 18px | 600 | 卡片标题 |
| 表格标题 | 15px | 500 | 表格列标题 |
| 正文 | 14px | 400 | 表格内容、表单 |
| 辅助 | 13px | 400 | 辅助信息 |
| 标签 | 12px | 400 | 状态标签 |

### 间距

- 侧边栏宽度：220px
- 顶部栏高度：56px
- 主内容区边距：24px
- 卡片间距：20px
- 卡片内边距：20px
- 表格行高：52px

### 圆角与阴影

- 卡片圆角：14px
- 按钮圆角：10px
- 输入框圆角：10px
- 卡片阴影：0 1px 3px rgba(0,0,0,0.04)

## 五、项目结构

```
jyadmin/
├── src/
│   ├── main.js
│   ├── App.vue
│   ├── router/
│   │   └── index.js
│   ├── stores/
│   │   ├── auth.js
│   │   └── app.js
│   ├── layouts/
│   │   ├── AdminLayout.vue
│   │   └── BlankLayout.vue
│   ├── components/
│   │   ├── AdminSidebar.vue
│   │   ├── AdminHeader.vue
│   │   ├── DataTable.vue
│   │   ├── SearchBar.vue
│   │   ├── FormModal.vue
│   │   └── StatusTag.vue
│   ├── views/
│   │   ├── login/
│   │   │   └── index.vue
│   │   ├── dashboard/
│   │   │   └── index.vue
│   │   ├── leads/
│   │   │   └── index.vue
│   │   ├── schools/
│   │   │   └── index.vue
│   │   ├── courses/
│   │   │   └── index.vue
│   │   ├── articles/
│   │   │   ├── index.vue
│   │   │   └── edit.vue
│   │   ├── banners/
│   │   │   └── index.vue
│   │   └── stats/
│   │       └── index.vue
│   ├── api/
│   │   ├── request.js
│   │   ├── auth.js
│   │   ├── leads.js
│   │   ├── schools.js
│   │   ├── courses.js
│   │   ├── articles.js
│   │   └── banners.js
│   ├── utils/
│   │   └── format.js
│   └── styles/
│       └── main.css
├── index.html
├── vite.config.js
├── .env
├── package.json
└── README.md
```

## 六、vite.config.js 配置

```javascript
import { defineConfig } from 'vite'
import vue from '@vitejs/plugin-vue'
import AutoImport from 'unplugin-auto-import/vite'
import Components from 'unplugin-vue-components/vite'
import { ElementPlusResolver } from 'unplugin-vue-components/resolvers'
import path from 'path'

export default defineConfig({
  plugins: [
    vue(),
    AutoImport({
      resolvers: [ElementPlusResolver()],
    }),
    Components({
      resolvers: [ElementPlusResolver()],
    }),
  ],
  resolve: {
    alias: {
      '@': path.resolve(__dirname, 'src'),
    },
  },
  server: {
    port: 5173,
    proxy: {
      '/api': {
        target: 'http://localhost:3001',
        changeOrigin: true,
      },
    },
  },
})
```

## 七、布局结构

```
┌────────────────────────────────────────────┐
│  AdminHeader（56px）                        │
│  折叠按钮 + 面包屑 + 用户信息 + 退出        │
├──────────┬─────────────────────────────────┤
│          │                                 │
│ Admin    │        主内容区                  │
│ Sidebar  │        <router-view />           │
│ 220px    │                                 │
│          │                                 │
└──────────┴─────────────────────────────────┘
```

### 侧边栏菜单

| 菜单项 | 图标 | 路由 |
|---|---|---|
| 工作台 | Odometer | /admin/dashboard |
| 线索管理 | User | /admin/leads |
| 机构管理 | OfficeBuilding | /admin/schools |
| 课程管理 | Reading | /admin/courses |
| 内容管理 | Document | /admin/articles |
| 轮播图管理 | Picture | /admin/banners |
| 数据统计 | DataAnalysis | /admin/stats |

### 顶部栏

- 左侧：折叠按钮 + 面包屑
- 右侧：管理员用户名 + 退出登录

## 八、路由设计

| 路径 | 组件 | 布局 | 说明 |
|---|---|---|---|
| /admin/login | views/login/index.vue | BlankLayout | 登录页 |
| /admin/dashboard | views/dashboard/index.vue | AdminLayout | 工作台 |
| /admin/leads | views/leads/index.vue | AdminLayout | 线索管理 |
| /admin/schools | views/schools/index.vue | AdminLayout | 机构管理 |
| /admin/courses | views/courses/index.vue | AdminLayout | 课程管理 |
| /admin/articles | views/articles/index.vue | AdminLayout | 文章列表 |
| /admin/articles/edit | views/articles/edit.vue | AdminLayout | 文章编辑 |
| /admin/banners | views/banners/index.vue | AdminLayout | 轮播图管理 |
| /admin/stats | views/stats/index.vue | AdminLayout | 数据统计 |

## 九、认证流程

### 登录

- 登录页 /admin/login
- 表单：用户名、密码
- 调用 POST /api/admin/login
- 成功后返回 token，存入 localStorage
- 跳转 /admin/dashboard

### 路由守卫

- 全局前置守卫，检查 localStorage 中的 token
- 没有 token 且访问非登录页 → 跳转 /admin/login
- 有 token 且访问登录页 → 跳转 /admin/dashboard

### 请求拦截

- Axios 请求拦截器自动带上 Authorization: Bearer <token>
- 响应拦截器统一处理错误
- 遇到 401 → 清除 token → 跳转登录页

## 十、API 请求封装

### src/api/request.js

```javascript
import axios from 'axios'
import { ElMessage } from 'element-plus'
import router from '@/router'

const request = axios.create({
  baseURL: '/api',
  timeout: 10000,
})

request.interceptors.request.use((config) => {
  const token = localStorage.getItem('admin_token')
  if (token) {
    config.headers.Authorization = `Bearer ${token}`
  }
  return config
})

request.interceptors.response.use(
  (response) => {
    const res = response.data
    if (res.code !== 0) {
      ElMessage.error(res.message || '请求失败')
      return Promise.reject(new Error(res.message))
    }
    return res.data
  },
  (error) => {
    if (error.response?.status === 401) {
      localStorage.removeItem('admin_token')
      router.push('/admin/login')
      ElMessage.error('登录已过期，请重新登录')
    } else {
      ElMessage.error(error.message || '网络错误')
    }
    return Promise.reject(error)
  }
)

export default request
```

### src/api/leads.js

```javascript
import request from './request'

export const getLeads = (params) => request.get('/admin/leads', { params })
export const getLeadDetail = (id) => request.get(`/admin/leads/${id}`)
export const updateLeadStatus = (id, data) => request.patch(`/admin/leads/${id}`, data)
export const exportLeads = (params) => request.get('/admin/leads/export', { params, responseType: 'blob' })
```

其他模块按同样方式封装。

## 十一、页面设计

### 1. 登录页 /admin/login

- 居中卡片，宽度 400px
- 顶部 Logo + 平台名“优进招生 · 后台管理”
- 表单：用户名、密码
- 主按钮：登录
- 错误提示区

### 2. 工作台 /admin/dashboard

顶部数据卡片（4 张）：

| 卡片 | 内容 |
|---|---|
| 今日新增线索 | 数字 + 环比 |
| 总线索数 | 数字 |
| 在招课程 | 数字 |
| 合作机构 | 数字 |

中部图表：

- 左：近 30 天线索趋势折线图
- 右：各来源渠道饼图

底部待办：

- 待跟进线索列表（前 10 条），点击查看详情

### 3. 线索管理 /admin/leads（核心）

顶部筛选栏：

- 状态下拉：全部 / 待跟进 / 已联系 / 已报名 / 已流失
- 时间范围：起止日期
- 来源类型下拉：全部 / 课程详情页 / 机构详情页 / 文章详情页 / 列表页 / 首页
- 搜索框：手机号搜索
- 右上角：导出按钮

数据表格：

| 列 | 说明 |
|---|---|
| 手机号 | 脱敏展示 138****8888 |
| 意向课程 | 用户选择的课程 |
| 来源页面 | source_title |
| 来源类型 | 中文类型 |
| 搜索关键词 | 为空时显示“直接访问” |
| 提交时间 | 精确到分钟 |
| 状态 | 可点击修改 |
| 操作 | 查看详情 |

点击行弹出详情抽屉：

- 完整手机号
- 意向课程
- 来源页面（标题 + 路径）
- 搜索关键词
- 完整来源 URL
- 提交时间
- 状态修改
- 备注输入框

### 4. 机构管理 /admin/schools

顶部操作栏：

- 搜索框
- 机构类型下拉
- 地区下拉
- 右上角：新增机构按钮

数据表格：

| 列 | 说明 |
|---|---|
| 机构名称 | |
| 机构类型 | |
| 联系人 | |
| 电话 | |
| 在招课程数 | |
| 状态 | 已认证 / 待认证 |
| 创建时间 | |
| 操作 | 编辑 / 删除 |

新增/编辑弹窗表单：

- 机构名称
- 机构 Logo（上传图片）
- 机构类型（下拉）
- 主营方向（多选标签）
- 机构简介（富文本）
- 联系人
- 电话
- 邮箱
- 地址
- 营业时间
- 成立年份
- 累计学员数
- 是否认证（开关）

### 5. 课程管理 /admin/courses

顶部操作栏：

- 搜索框
- 所属机构下拉
- 课程类型下拉
- 状态下拉
- 右上角：新增课程按钮

数据表格：

| 列 | 说明 |
|---|---|
| 课程标题 | |
| 所属机构 | |
| 课程类型 | |
| 地区 | |
| 上课形式 | |
| 状态 | 已上架 / 已下架 |
| 报名人数 | |
| 创建时间 | |
| 操作 | 编辑 / 上下架 / 删除 |

新增/编辑弹窗表单：

- 课程标题
- 所属机构（下拉）
- 课程类型（下拉）
- 地区
- 上课形式（线下 / 直播 / 录播）
- 封面图（上传）
- 课程描述（富文本）
- 适合人群（多行文本）
- 课程大纲（列表形式编辑）
- 师资介绍（列表形式编辑）
- 已报名人数

### 6. 内容管理 /admin/articles

顶部操作栏：

- 分类下拉
- 搜索框
- 右上角：新增文章按钮

数据表格：

| 列 | 说明 |
|---|---|
| 标题 | |
| 分类 | |
| 阅读量 | |
| 发布时间 | |
| 状态 | 已发布 / 草稿 |
| 操作 | 编辑 / 删除 |

新增/编辑页面（独立页面，路由 /admin/articles/edit）：

- 标题
- 分类（下拉）
- 摘要
- 封面图（上传）
- 正文（Tiptap 富文本编辑器，支持图片上传到 OSS）
- 发布时间
- 保存 / 发布按钮

### 7. 轮播图管理 /admin/banners

卡片网格布局，每张卡片：

- 背景图缩略图
- 标题
- 副标题
- 排序
- 启用状态（开关）
- 操作：编辑 / 删除

顶部：新增轮播图按钮。

新增/编辑弹窗表单：

- 标题
- 副标题
- 背景图（上传）
- 左上角标签
- 右上角标签
- 按钮文字
- 跳转链接
- 排序
- 是否启用

### 8. 数据统计 /admin/stats

顶部 Tab：线索趋势 / 来源分析 / 课程排行 / 机构排行

每个 Tab 显示对应图表：

- 线索趋势：折线图，按天统计
- 来源分析：饼图 + 表格，按 source_type 统计
- 课程排行：横向柱状图，按线索数排序
- 机构排行：横向柱状图，按课程数排序

时间范围选择器：近 7 天 / 近 30 天 / 自定义

## 十二、通用组件

### DataTable.vue

- 接收 columns（列定义）、data、loading、total、page、pageSize
- 支持自定义列渲染（slot）
- 支持分页
- 支持行选择（可选）

### SearchBar.vue

- 接收 fields（搜索字段定义）
- 支持输入框、下拉框、日期范围
- 搜索、重置按钮
- 右侧自定义按钮（如“新增”）

### FormModal.vue

- 接收 visible、title、fields（表单字段）、modelValue
- 支持输入框、下拉、开关、上传、富文本
- 提交、取消按钮
- 表单校验

### StatusTag.vue

- 接收 status、type（线索/机构/课程）
- 自动映射颜色
- 支持点击修改（可选）

## 十三、状态标签颜色

| 状态 | 颜色 |
|---|---|
| 待跟进 | 橙色 |
| 已联系 | 蓝色 |
| 已报名 | 绿色 |
| 已流失 | 灰色 |
| 已认证 | 绿色 |
| 待认证 | 橙色 |
| 已上架 | 绿色 |
| 已下架 | 灰色 |
| 已发布 | 绿色 |
| 草稿 | 灰色 |

## 十四、开发顺序

1. 项目初始化（Vite + Vue 3）
2. 安装依赖（Vue Router、Pinia、Element Plus、Axios、ECharts、Tiptap、dayjs、xlsx）
3. 配置 vite.config.js（Element Plus 自动导入 + proxy）
4. 配置 Tailwind CSS
5. 配置路由（src/router/index.js）
6. 配置 Pinia store（auth.js、app.js）
7. 封装 Axios（src/api/request.js）
8. 实现登录页
9. 实现路由守卫
10. 实现后台布局（AdminLayout + Sidebar + Header）
11. 实现通用组件（DataTable、SearchBar、FormModal、StatusTag）
12. 实现线索管理（核心）
13. 实现机构管理
14. 实现课程管理
15. 实现内容管理（含富文本）
16. 实现轮播图管理
17. 实现数据统计（含图表）
18. 实现工作台首页

## 十五、注意事项

- 后台管理系统与前台展示系统独立，不用 Nuxt
- 所有接口通过 Axios 请求，统一封装
- Token 存在 localStorage，key 为 admin_token
- 401 时自动跳转登录页
- 所有删除操作二次确认
- 表单校验要严格
- 富文本编辑器输出的 HTML 要过滤危险标签
- 表格、表单、弹窗风格统一
- 所有图片上传走后端接口 /api/admin/upload/image
- 不要实现任何与前台展示、价格、支付、评论相关的功能

## 十六、输出格式

每实现一个页面或组件，请输出：

1. 完整的 .vue 文件
2. 用到的 API 调用
3. 用到的 store
4. 路由配置（如有变化）

请从第 1 步开始：项目初始化 + 配置 vite.config.js + 配置路由 + 配置 Axios 封装。