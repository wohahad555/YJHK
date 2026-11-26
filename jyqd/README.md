# 启航招生（jyqd）

课程与机构展示平台：展示课程 / 机构 / 资讯，收集免费咨询线索，SEO 优先。

技术栈：Nuxt 4 · Vue 3 · Tailwind CSS · Nuxt UI

规范文档：

- [DESIGN.md](./DESIGN.md) — UI / 交互 / SEO 基准
- [FEATURES.md](./FEATURES.md) — 功能范围与路由清单

## Setup

```bash
pnpm install
```

## Development

```bash
pnpm dev
```

访问 `http://localhost:3000`

## Production

```bash
pnpm build
pnpm start
```

生产服务默认监听 `3002`；设置 `NITRO_PORT` 或 `PORT` 可覆盖默认值。构建后也可用 `pnpm preview` 在 `3002` 端口预览。

## Scripts

| 命令 | 说明 |
|---|---|
| `pnpm dev` | 开发服务器 |
| `pnpm build` | 生产构建 |
| `pnpm start` | 启动生产服务（默认端口 `3002`） |
| `pnpm lint` | ESLint |
| `pnpm typecheck` | 类型检查 |
