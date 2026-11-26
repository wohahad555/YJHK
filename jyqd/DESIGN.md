# 启航招生 · 设计与开发规范

> 本文件是全站 UI 的唯一基准。所有页面、组件、AI 生成内容都必须遵守。
> 交给 AI 时，把本文件与 FEATURES.md 一起复制。

---

## 一、项目信息

| 项 | 内容 |
|---|---|
| 项目名 | jyqd |
| 平台名 | 启航招生 |
| 框架 | Nuxt 4 + Vue 3 + JavaScript（非 TypeScript） |
| 样式方案 | Tailwind CSS |
| UI 组件库 | Nuxt UI |
| 图标 | Lucide（通过 @nuxt/icon 或 @iconify/vue） |
| 定位 | 代理招生展示平台 |
| 核心目标 | 展示课程与机构，收集咨询线索，SEO 优先 |

---

## 二、绝对禁止事项

| 禁止项 | 说明 |
|---|---|
| 价格字段 | 不展示任何价格、折扣、划线价 |
| 评分 / 星级 | 不展示学员评分、星级 |
| 评论模块 | 不展示学员评价、留言 |
| 登录 / 注册 | 无用户系统 |
| 用户中心 | 无个人中心、我的页面 |
| 购物车 / 支付 | 无交易功能 |
| 彩色图标 | 只用线性单色图标 |
| 重阴影 / 描边 | 阴影要轻，禁止硬边框 |
| 多主色混排 | 单页主色不超过 2 种 |

---

## 三、色彩规范

### 主色

| 名称 | 色值 | 用途 |
|---|---|---|
| 品牌深蓝 | #1E3A5F | 导航栏、主按钮、标题、Footer |
| 品牌深蓝（深） | #162D4A | 按钮悬浮、强调状态 |
| 品牌中蓝 | #2E5D8C | 辅助强调、渐变过渡 |
| 品牌金 | #B8956A | 认证标识、关键点缀 |

### 中性色

| 名称 | 色值 | 用途 |
|---|---|---|
| 标题黑 | #1A1A1A | 一级标题、卡片标题 |
| 正文灰 | #4A4A4A | 正文、描述文字 |
| 辅助灰 | #8C8C8C | 辅助信息、时间 |
| 分割线 | #E8E8E8 | 卡片边框、分割线 |
| 页面底 | #FAFAFA | 页面背景 |
| 卡片白 | #FFFFFF | 卡片背景 |

### 状态色

| 名称 | 色值 | 用途 |
|---|---|---|
| 成功绿 | #10B981 | 已认证、通过 |
| 警告橙 | #F59E0B | 待处理、限额 |
| 错误红 | #EF4444 | 错误提示、校验 |

### 使用规则

- 单页主色不超过 2 种（深蓝 + 金）
- 金色只用于认证标识、标签、关键数字，不用于按钮或大面积元素
- 背景色保持干净，大面积留白
- 禁止大红大绿、高饱和渐变

---

## 四、字体规范

### 字体族

```
Inter, "Source Han Sans SC", "Noto Sans SC", "PingFang SC",
"Hiragino Sans GB", "Microsoft YaHei", system-ui, -apple-system, sans-serif
```

### 字号层级

| 名称 | 字号 | 字重 | 行高 | 用途 |
|---|---|---|---|---|
| H1 | 32px | 600 | 1.3 | 页面主标题 |
| H2 | 22px | 600 | 1.4 | 板块标题 |
| H3 | 17px | 500 | 1.4 | 卡片标题 |
| 正文 | 15px | 400 | 1.7 | 主体内容 |
| 辅助 | 13px | 400 | 1.6 | 时间、说明 |
| 标签 | 12px | 400 | 1.5 | 标签、徽章 |

### 规则

- 标题与正文对比要强
- 正文行高 1.7
- 禁止全篇加粗
- 禁止字号小于 12px

---

## 五、间距规范

| 名称 | 数值 | 用途 |
|---|---|---|
| 页面左右边距 | 20px | 内容与屏幕边缘 |
| 内容最大宽度 | 1200px | 居中布局 |
| 板块间距 | 40px | 两个 section 之间 |
| 卡片间距 | 20px | 网格卡片之间 |
| 卡片内边距 | 20px | 卡片内容与边框 |
| 元素间距 | 8 / 12 / 16px | 文字、图标、按钮 |

---

## 六、圆角与阴影

| 元素 | 圆角 | 阴影 |
|---|---|---|
| 卡片 | 14px | 0 1px 3px rgba(0,0,0,0.04) |
| 卡片悬浮 | 14px | 0 4px 16px rgba(0,0,0,0.08) + 上移 2px |
| 按钮 | 10px | 无 |
| 输入框 | 10px | 无 |
| 标签 | 7px | 无 |
| 徽章 | 9999px | 无 |

---

## 七、按钮规范

### 主按钮

- 背景 #1B3A5C
- 文字白色
- 高度 40px（表单内）/ 44px（转化区）
- 内边距 0 18px
- 圆角 10px
- 悬浮背景 #16304C

### 次按钮

- 背景白色
- 边框 1px #1B3A5C
- 文字 #1B3A5C
- 悬浮背景 #F1F5F9

### 文字按钮

- 无背景
- 文字 #1B3A5C
- 带右箭头，悬浮箭头右移 2px

### 规则

- 一屏内主按钮不超过 2 个
- 禁止三种以上按钮混排

---

## 八、图标规范

- 使用 Lucide 图标集
- 线宽统一 1.5px
- 尺寸：16 / 20 / 24px 三档
- 颜色：默认 #64748B，激活时 #1B3A5C
- 禁止彩色图标、立体图标、卡通图标

---

## 九、卡片规范

### 标准卡片

- 背景白
- 边框 1px #E2E8F0
- 圆角 14px
- 内边距 20px
- 阴影轻
- 悬浮上移 2px

### 课程卡片结构

1. 封面图（16:9，圆角 10px）
2. 机构 Logo + 机构名
3. 课程标题（两行截断）
4. 标签组（地区 / 上课形式）
5. 分隔线
6. 底部：报名人数 + 咨询按钮

### 机构卡片结构

1. 机构 Logo + 机构名 + 认证标识
2. 在招课程数
3. 主营课程标签
4. 分隔线
5. 底部：成立年限 + 查看主页

---

## 十、页面结构规范

### 通用结构

```
AppHeader.vue（吸顶，高 64px）
↓
<NuxtPage />（页面内容）
↓
AppFooter.vue（深蓝背景）
```

### 每个页面必须包含

1. 唯一的 <h1>
2. 面包屑（详情页需要）
3. 语义化标签：<main> <section> <article>
4. useSeoMeta() 设置 title 和 description

---

## 十一、SEO 规范

### 每个页面必须调用 useSeoMeta

```vue
<script setup>
useSeoMeta({
  title: '页面标题 - 启航招生',
  description: '页面描述，包含核心关键词，不超过 160 字。',
  ogTitle: '页面标题',
  ogDescription: '分享描述',
  ogImage: 'https://你的域名.com/og.png',
  ogType: 'website',
})
</script>
```

### 结构化数据

- 首页：WebSite + SearchAction
- 课程详情：Course
- 机构主页：EducationalOrganization
- 文章详情：Article
- 面包屑：BreadcrumbList

### 图片规范

- 所有 <img> 必须有 alt
- 使用 loading="lazy"
- 使用 width 和 height 避免布局偏移
- 优先 WebP 格式

### 语义化标签

- Header 用 <header>
- 导航用 <nav>
- 主体用 <main>
- 板块用 <section>
- 文章用 <article>
- 底部用 <footer>

### 标题层级

- 每个页面有且只有一个 <h1>
- 板块用 <h2>
- 卡片标题用 <h3>
- 禁止用 <div> 模拟标题

### 链接

- 所有链接用 <a>，不用 <div onclick>
- 链接文字要有意义，禁止“点击这里”
- 外链加 rel="noopener"

---

## 十二、Tailwind 配置

export default {
  theme: {
    extend: {
      colors: {
        brand: {
          DEFAULT: '#1E3A5F',
          deep: '#162D4A',
          mid: '#2E5D8C',
        },
        gold: '#B8956A',
        ink: '#1A1A1A',
        body: '#4A4A4A',
        muted: '#8C8C8C',
        line: '#E8E8E8',
        page: '#FAFAFA',
      },
      borderRadius: {
        card: '14px',
        btn: '10px',
      },
      boxShadow: {
        card: '0 1px 3px rgba(0,0,0,0.04)',
        lift: '0 4px 16px rgba(0,0,0,0.08)',
      },
      maxWidth: {
        container: '1200px',
      },
    },
  },
}
---

## 十三、全局 CSS 规范

```css
/* assets/css/main.css */
/* assets/css/main.css */
@tailwind base;
@tailwind components;
@tailwind utilities;

html {
  scroll-behavior: smooth;
}

body {
  font-family: "Inter", "Source Han Sans SC", "Noto Sans SC", "PingFang SC",
    "Hiragino Sans GB", "Microsoft YaHei", system-ui, sans-serif;
  font-size: 15px;
  line-height: 1.7;
  color: #4A4A4A;
  background: #FAFAFA;
  -webkit-font-smoothing: antialiased;
}

.container-page {
  max-width: 1200px;
  margin: 0 auto;
  padding-left: 20px;
  padding-right: 20px;
}

.section-gap {
  margin-top: 40px;
}

.card {
  background: #fff;
  border: 1px solid #E8E8E8;
  border-radius: 14px;
  box-shadow: 0 1px 3px rgba(0,0,0,0.04);
}

.card-lift {
  transition: box-shadow .22s ease, transform .22s ease;
}

.card-lift:hover {
  box-shadow: 0 4px 16px rgba(0,0,0,0.08);
  transform: translateY(-2px);
}

.btn-primary {
  height: 40px;
  padding: 0 18px;
  border-radius: 10px;
  background: #1E3A5F;
  color: #fff;
  font-size: 14px;
  font-weight: 500;
  display: inline-flex;
  align-items: center;
  justify-content: center;
  gap: 6px;
  transition: background .2s ease;
}

.btn-primary:hover {
  background: #162D4A;
}

.btn-secondary {
  height: 40px;
  padding: 0 18px;
  border-radius: 10px;
  background: #fff;
  color: #1E3A5F;
  border: 1px solid #1E3A5F;
  font-size: 14px;
  font-weight: 500;
  display: inline-flex;
  align-items: center;
  justify-content: center;
  gap: 6px;
}

.btn-secondary:hover {
  background: #F1F5F9;
}

.chip {
  display: inline-flex;
  align-items: center;
  height: 26px;
  padding: 0 10px;
  border-radius: 9999px;
  background: #F5F5F5;
  color: #4A4A4A;
  font-size: 12px;
  transition: all .2s ease;
}

.chip:hover {
  background: #EEF3F8;
  color: #1E3A5F;
}

.tab {
  display: inline-flex;
  align-items: center;
  height: 32px;
  padding: 0 12px;
  border-radius: 8px;
  font-size: 13px;
  color: #4A4A4A;
  cursor: pointer;
  transition: all .2s ease;
}

.tab:hover {
  background: #F5F5F5;
  color: #1E3A5F;
}

.tab.is-active {
  background: #1E3A5F;
  color: #fff;
  font-weight: 500;
}

.filter-item {
  cursor: pointer;
  padding: 5px 10px;
  border-radius: 8px;
  font-size: 13px;
  color: #4A4A4A;
  transition: all .2s ease;
}

.filter-item:hover {
  background: #F5F5F5;
  color: #1E3A5F;
}

.filter-item.is-active {
  background: #EEF3F8;
  color: #1E3A5F;
  font-weight: 500;
}
```