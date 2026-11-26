# 优进好课阿里云部署清单

本文按当前代码结构整理，包含三个独立项目：

| 项目 | 目录 | 生产运行方式 |
| --- | --- | --- |
| 前台网站 | `jyqd/` | Nuxt Node 服务，监听 3002 |
| 后台管理 | `jyadmin/` | Vite 构建为静态文件，由 Nginx 提供 |
| 后端 API | `jyhd/` | NestJS Node 服务，监听 3001 |

建议使用一台 ECS 运行 Node.js、Nginx 和 PM2，另配同地域、同 VPC 的 RDS MySQL 和 OSS Bucket。示例域名使用 `www.example.com`、`admin.example.com`、`api.example.com`，部署时替换成自己的域名。

## 一、部署前准备

- [ ] 阿里云 ECS：Ubuntu 24.04 LTS，安装 Node.js 22、Nginx、PM2、Git、pnpm。
- [ ] RDS MySQL：建议 MySQL 8.0，与 ECS 放在同地域、同 VPC；不要将数据库端口开放到公网。
- [ ] 阿里云 OSS：创建 Bucket，记下地域和 Bucket 名称；给应用配置仅具备该 Bucket 所需权限的 RAM 凭证，优先使用 ECS RAM 角色。
- [ ] 域名：准备前台、后台和 API 域名，配置 DNS 指向 ECS；境内部署前完成 ICP 备案。
- [ ] HTTPS：为上述域名申请并部署有效的 TLS 证书。
- [ ] ECS 安全组只开放 SSH（限制为自己的 IP）、HTTP 80 和 HTTPS 443。不要对公网开放 3001、3002、3306。
- [ ] 规划数据库备份、ECS 重启后的进程自启动和日志轮转。

建议的访问关系：

| 域名 | Nginx 转发目标 |
| --- | --- |
| `www.example.com` | Nuxt：`127.0.0.1:3002` |
| `admin.example.com` | 后台静态文件；`/api/` 转发到 `127.0.0.1:3001` |
| `api.example.com` | NestJS：`127.0.0.1:3001` |

后台目前通过相对路径 `/api` 请求接口，因此后台域名的 Nginx 也必须转发 `/api/`。前台可将 API 配置为 `https://api.example.com/api`。

## 二、创建数据库和数据表

**完整建表脚本（推荐直接导入）：** [`jyhd/scripts/schema.sql`](jyhd/scripts/schema.sql)

```bash
# 将 yjhk 换成你的实际库名（报错里若是 yjhk.dict_items，库名就是 yjhk）
mysql -u用户名 -p -D yjhk < /path/to/jyhd/scripts/schema.sql
```

也可用宝塔「数据库 → 导入」或 Navicat 执行该文件。脚本均为 `CREATE TABLE IF NOT EXISTS`，可重复执行。

新建数据库的 `schema.sql` 已包含课程、机构、文章的 SEO 字段。已有数据库升级时，请在部署新版后端前执行一次 [`jyhd/scripts/migrate-seo-fields.sql`](jyhd/scripts/migrate-seo-fields.sql)，不要对已有字段重复执行：

```bash
mysql -u用户名 -p -D yjhk < /path/to/jyhd/scripts/migrate-seo-fields.sql
```

仅 AI 线索单表增量见：[`jyhd/scripts/yjhk_lead.sql`](jyhd/scripts/yjhk_lead.sql)。

字典默认数据（`dict_items`）见：[`jyhd/scripts/dict_items_seed.sql`](jyhd/scripts/dict_items_seed.sql)。建表后再导入；后端启动时也会自动补种，若启动曾因缺表失败，可手动执行该脚本后重启。

---

下面为同内容的展开说明。先在阿里云 RDS 控制台创建数据库账号也可以；若通过 SQL 创建，请在 RDS SQL 控制台或 MySQL 客户端以有建库、建用户权限的账号执行。将密码和来源限制按自己的环境替换。`'%'` 只是 SQL 用户的 Host 匹配范围，网络访问仍应通过 RDS 白名单/安全组限制为 ECS 所在网络。

```sql
CREATE DATABASE IF NOT EXISTS `jyqd`
  CHARACTER SET utf8mb4
  COLLATE utf8mb4_unicode_ci;

CREATE USER IF NOT EXISTS 'jyqd_app'@'%'
  IDENTIFIED BY 'REPLACE_WITH_A_LONG_RANDOM_DATABASE_PASSWORD';

GRANT SELECT, INSERT, UPDATE, DELETE
  ON `jyqd`.*
  TO 'jyqd_app'@'%';

USE `jyqd`;

CREATE TABLE IF NOT EXISTS `admins` (
  `id` BIGINT NOT NULL AUTO_INCREMENT,
  `username` VARCHAR(50) NOT NULL,
  `password` VARCHAR(255) NOT NULL,
  `created_at` DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,
  PRIMARY KEY (`id`),
  UNIQUE KEY `uq_admins_username` (`username`)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

CREATE TABLE IF NOT EXISTS `schools` (
  `id` BIGINT NOT NULL AUTO_INCREMENT,
  `name` VARCHAR(100) NOT NULL,
  `logo` VARCHAR(512) NULL,
  `category` VARCHAR(50) NULL,
  `region` VARCHAR(50) NULL,
  `verified` TINYINT NOT NULL DEFAULT 0,
  `course_count` INT NOT NULL DEFAULT 0,
  `main_tags` VARCHAR(255) NULL,
  `description` TEXT NULL,
  `intro` TEXT NULL,
  `seo_title` VARCHAR(60) NULL,
  `seo_description` VARCHAR(160) NULL,
  `seo_keywords` VARCHAR(500) NULL,
  `certs` JSON NULL,
  `contact_name` VARCHAR(50) NULL,
  `phone` VARCHAR(20) NULL,
  `email` VARCHAR(100) NULL,
  `address` VARCHAR(255) NULL,
  `business_hours` VARCHAR(100) NULL,
  `founded_year` INT NULL,
  `student_count` INT NOT NULL DEFAULT 0,
  `created_at` DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,
  `updated_at` DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
  `deleted_at` DATETIME NULL,
  PRIMARY KEY (`id`),
  KEY `idx_schools_category` (`category`),
  KEY `idx_schools_region` (`region`),
  KEY `idx_schools_deleted_at` (`deleted_at`)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

CREATE TABLE IF NOT EXISTS `courses` (
  `id` BIGINT NOT NULL AUTO_INCREMENT,
  `title` VARCHAR(200) NOT NULL,
  `school_id` BIGINT NOT NULL,
  `category` VARCHAR(50) NULL,
  `region` VARCHAR(50) NULL,
  `mode` VARCHAR(20) NULL,
  `students` INT NOT NULL DEFAULT 0,
  `status` TINYINT NOT NULL DEFAULT 1,
  `cover` VARCHAR(512) NULL,
  `badge` VARCHAR(50) NULL,
  `tags` VARCHAR(255) NULL,
  `summary` VARCHAR(500) NULL,
  `seo_title` VARCHAR(60) NULL,
  `seo_description` VARCHAR(160) NULL,
  `seo_keywords` VARCHAR(500) NULL,
  `deadline_text` VARCHAR(100) NULL,
  `features` JSON NULL,
  `description` TEXT NULL,
  `target_audience` TEXT NULL,
  `syllabus` JSON NULL,
  `teachers` JSON NULL,
  `created_at` DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,
  `updated_at` DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
  `deleted_at` DATETIME NULL,
  PRIMARY KEY (`id`),
  KEY `idx_courses_school_id` (`school_id`),
  KEY `idx_courses_category` (`category`),
  KEY `idx_courses_region` (`region`),
  KEY `idx_courses_mode` (`mode`),
  KEY `idx_courses_status` (`status`),
  KEY `idx_courses_deleted_at` (`deleted_at`)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

CREATE TABLE IF NOT EXISTS `leads` (
  `id` BIGINT NOT NULL AUTO_INCREMENT,
  `phone` VARCHAR(20) NOT NULL,
  `course` VARCHAR(200) NOT NULL,
  `source_page` VARCHAR(255) NOT NULL,
  `source_title` VARCHAR(255) NULL,
  `source_type` VARCHAR(20) NULL,
  `search_keyword` VARCHAR(100) NULL,
  `referrer` VARCHAR(500) NULL,
  `submitted_at` DATETIME NOT NULL,
  `status` VARCHAR(20) NOT NULL DEFAULT '待跟进',
  `created_at` DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,
  `updated_at` DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
  PRIMARY KEY (`id`),
  KEY `idx_leads_phone` (`phone`),
  KEY `idx_leads_submitted_at` (`submitted_at`),
  KEY `idx_leads_status` (`status`)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

CREATE TABLE IF NOT EXISTS `articles` (
  `id` BIGINT NOT NULL AUTO_INCREMENT,
  `title` VARCHAR(200) NOT NULL,
  `category` VARCHAR(50) NULL,
  `summary` VARCHAR(500) NULL,
  `seo_title` VARCHAR(60) NULL,
  `seo_description` VARCHAR(160) NULL,
  `seo_keywords` VARCHAR(500) NULL,
  `content` TEXT NULL,
  `cover` VARCHAR(512) NULL,
  `author` VARCHAR(50) NULL,
  `views` INT NOT NULL DEFAULT 0,
  `published_at` DATETIME NULL,
  `created_at` DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,
  `updated_at` DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
  `deleted_at` DATETIME NULL,
  PRIMARY KEY (`id`),
  KEY `idx_articles_category` (`category`),
  KEY `idx_articles_published_at` (`published_at`),
  KEY `idx_articles_deleted_at` (`deleted_at`)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

CREATE TABLE IF NOT EXISTS `banners` (
  `id` BIGINT NOT NULL AUTO_INCREMENT,
  `title` VARCHAR(200) NOT NULL,
  `image` VARCHAR(512) NULL,
  `sort` INT NOT NULL DEFAULT 0,
  `enabled` TINYINT NOT NULL DEFAULT 1,
  `created_at` DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,
  `updated_at` DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
  PRIMARY KEY (`id`)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

CREATE TABLE IF NOT EXISTS `hot_topics` (
  `id` BIGINT NOT NULL AUTO_INCREMENT,
  `title` VARCHAR(100) NOT NULL,
  `subtitle` VARCHAR(200) NULL,
  `icon` VARCHAR(80) NULL,
  `tone` VARCHAR(20) NOT NULL DEFAULT 'brand',
  `link` VARCHAR(255) NULL,
  `sort` INT NOT NULL DEFAULT 0,
  `enabled` TINYINT NOT NULL DEFAULT 1,
  `created_at` DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,
  `updated_at` DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
  PRIMARY KEY (`id`)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

CREATE TABLE IF NOT EXISTS `feedbacks` (
  `id` BIGINT NOT NULL AUTO_INCREMENT,
  `name` VARCHAR(50) NULL,
  `phone` VARCHAR(20) NOT NULL,
  `type` VARCHAR(50) NOT NULL,
  `content` TEXT NOT NULL,
  `status` VARCHAR(20) NOT NULL DEFAULT '待处理',
  `created_at` DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,
  `updated_at` DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
  PRIMARY KEY (`id`),
  KEY `idx_feedbacks_type` (`type`),
  KEY `idx_feedbacks_status` (`status`)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

CREATE TABLE IF NOT EXISTS `dict_items` (
  `id` BIGINT NOT NULL AUTO_INCREMENT,
  `type` VARCHAR(50) NOT NULL,
  `label` VARCHAR(100) NOT NULL,
  `value` VARCHAR(100) NOT NULL,
  `sort` INT NOT NULL DEFAULT 0,
  `enabled` TINYINT NOT NULL DEFAULT 1,
  `created_at` DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,
  `updated_at` DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
  PRIMARY KEY (`id`),
  UNIQUE KEY `uq_dict_items_type_value` (`type`, `value`),
  KEY `idx_dict_items_type` (`type`)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

-- AI 在线咨询：欢迎语 / 系统提示词等（后台「智能客服」可改）
CREATE TABLE IF NOT EXISTS `agent_settings` (
  `id` BIGINT NOT NULL AUTO_INCREMENT,
  `enabled` TINYINT NOT NULL DEFAULT 1,
  `welcome_message` TEXT NOT NULL,
  `system_prompt` TEXT NOT NULL,
  `temperature` DECIMAL(3,2) NOT NULL DEFAULT 0.70,
  `max_tokens` INT NOT NULL DEFAULT 1024,
  `updated_at` DATETIME(6) NOT NULL DEFAULT CURRENT_TIMESTAMP(6) ON UPDATE CURRENT_TIMESTAMP(6),
  PRIMARY KEY (`id`)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

-- AI 会话归档线索（与表单线索 leads 分开）
CREATE TABLE IF NOT EXISTS `yjhk_lead` (
  `id` BIGINT NOT NULL AUTO_INCREMENT,
  `name` VARCHAR(50) NOT NULL DEFAULT '无',
  `phone` VARCHAR(30) NOT NULL DEFAULT '无',
  `wechat` VARCHAR(80) NOT NULL DEFAULT '无',
  `area` VARCHAR(100) NOT NULL DEFAULT '无',
  `remark` TEXT NOT NULL,
  `channel` VARCHAR(100) NOT NULL DEFAULT '优进HK网站AI客服',
  `session_id` VARCHAR(64) DEFAULT NULL,
  `status` VARCHAR(20) NOT NULL DEFAULT '待跟进',
  `chat_history` MEDIUMTEXT,
  `archive_reason` VARCHAR(20) DEFAULT NULL,
  `create_time` DATETIME(6) NOT NULL DEFAULT CURRENT_TIMESTAMP(6),
  `updated_at` DATETIME(6) NOT NULL DEFAULT CURRENT_TIMESTAMP(6) ON UPDATE CURRENT_TIMESTAMP(6),
  PRIMARY KEY (`id`),
  UNIQUE KEY `UQ_yjhk_lead_session_id` (`session_id`),
  KEY `IDX_yjhk_lead_phone` (`phone`),
  KEY `IDX_yjhk_lead_status` (`status`)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;
```

> **重要：** 后端在 `NODE_ENV=production` 时关闭 TypeORM `synchronize`，不会自动创建或更新业务主表。以上 SQL 是当前实体对应的初始表结构；如果今后修改实体，需另行准备并先验证数据库变更 SQL，不能依赖应用启动自动同步。
>
> `agent_settings` / `yjhk_lead` 在后端启动时也会 `CREATE TABLE IF NOT EXISTS` 做兜底；生产仍建议按上面 SQL 预先建好，便于权限与备份策略统一。

确认数据库和表已创建：

```sql
USE `jyqd`;
SHOW TABLES;
```

## 三、部署后端 API（jyhd）

1. 将 `jyhd` 项目上传到 ECS，例如 `/opt/jyqd/jyhd`。
2. 在服务器项目目录创建生产 `.env`（勿提交到代码仓库），填写下列配置：

```dotenv
PORT=3001
NODE_ENV=production

DB_HOST=你的RDS内网地址
DB_PORT=3306
DB_USER=jyqd_app
DB_PASSWORD=与创建数据库账号时相同的强密码
DB_NAME=jyqd

JWT_SECRET=替换为至少32字节随机值
JWT_EXPIRES_IN=7d
ADMIN_USERNAME=替换为非默认管理员名
ADMIN_PASSWORD=替换为高强度唯一密码

CORS_ORIGINS=https://www.example.com,https://admin.example.com

OSS_REGION=oss-cn-beijing
OSS_BUCKET=你的Bucket名称
OSS_ACCESS_KEY_ID=你的RAM访问密钥ID
OSS_ACCESS_KEY_SECRET=你的RAM访问密钥Secret
OSS_USE_PROXY=true
APP_PUBLIC_URL=https://api.example.com

# 企业微信群机器人（可选；表单线索 + AI 有效线索入库时推送）
WECOM_WEBHOOK_URL=

# 火山方舟（前台「在线咨询」必填，否则对话不可用）
ARK_API_KEY=你的方舟APIKey
ARK_BASE_URL=https://ark.cn-beijing.volces.com/api/v3
ARK_MODEL_ID=ep-xxxxxxxx
# 生产勿开；仅排查流式分片时设为 1
# ARK_STREAM_DEBUG=0
```

按 Bucket 实际地域修改 `OSS_REGION`。`APP_PUBLIC_URL` 用于生成图片代理 URL；启用代理时，上传图片会通过 `https://api.example.com/api/files/...` 提供访问。生产环境必须设置为浏览器可访问的 API HTTPS 域名，不能留为 `localhost`；后端现在会在上传时拒绝缺失或指向本机的配置。修改该配置只影响新上传图片，数据库中已保存为 `localhost` 的旧图片地址需在后台重新上传或改为正式 API 域名。不要使用默认 JWT 密钥、默认管理员凭据或空数据库密码。

**AI 线索规则（上线后行为）：**

- 结束对话 / 闲置约 3 分钟 / 关闭页面时，后端按会话提取姓名、手机、微信、地区、备注。
- **仅当手机号或微信号至少一项不为「无」** 才写入 `yjhk_lead` 并推送企微；否则丢弃，不入库、不推送。
- 同一 `session_id` 只会成功入库一次（表上有唯一索引）。
- 对话接口固定 `stream=true`；Nginx 必须按下文关闭 SSE 缓冲，否则无打字机效果。

3. 安装依赖并构建：

```bash
cd /opt/jyqd/jyhd
npm ci
npm run build
```

4. 启动并设置 PM2 开机自启：

```bash
npm install -g pm2
pm2 start dist/main.js --name jyhd
pm2 save
pm2 startup
```

执行 `pm2 startup` 输出的命令，并用有权限的用户执行；部署账号应与后续执行 `pm2 save` 的账号一致。

## 四、部署前台网站（jyqd）

1. 将 `jyqd` 上传至 `/opt/jyqd/jyqd`。
2. Nuxt 需配置 API 地址与**正式站点域名**（SEO 的 sitemap / robots / JSON-LD / canonical 依赖后者）。构建和运行时均设置：

```bash
cd /opt/jyqd/jyqd
corepack enable
pnpm install --frozen-lockfile
```

在构建/启动进程环境中设置（将域名换成自己的）：

```bash
export NUXT_PUBLIC_API_BASE=/api
export NUXT_API_PROXY=http://127.0.0.1:3001
export NUXT_PUBLIC_SITE_URL=https://www.example.com
pnpm build
```

也可在项目目录写生产 `.env`（勿提交仓库）：

```dotenv
NUXT_PUBLIC_API_BASE=/api
NUXT_API_PROXY=http://127.0.0.1:3001
NUXT_PUBLIC_SITE_URL=https://www.example.com
```

3. 构建并运行：

```bash
# PM2 配置文件随项目部署，直接启动编译产物并设置 3002
pm2 start ecosystem.config.cjs
pm2 save
```

Nuxt 编译产物在运行时读取 `NITRO_PORT` / `PORT`；只在构建时设置变量不会改变产物默认端口。仓库中的 `ecosystem.config.cjs` 随部署提供 3002 运行时配置。若已用同名 PM2 进程直接启动旧配置，先删除该 PM2 进程再按上方命令启动项目配置（不会停止其他名称的 PM2 进程）：

```bash
pm2 delete jyhk-web
pm2 start ecosystem.config.cjs
pm2 save
```

设置 API 地址时继续在构建/PM2 运行环境中提供 `NUXT_PUBLIC_API_BASE` 和 `NUXT_PUBLIC_SITE_URL`。确认新端口已监听后，再将 Nginx 前台站点的上游设为 `127.0.0.1:3002` 并 reload Nginx。不要停止占用 3000 的其他服务。

**SEO 相关（前台已内置）：**

| 地址 | 说明 |
| --- | --- |
| `https://www.example.com/robots.txt` | 允许抓取；`Sitemap` 指向下方地址（随 `NUXT_PUBLIC_SITE_URL` 生成） |
| `https://www.example.com/sitemap.xml` | 主要栏目入口（首页、课程、机构、资讯等） |
| 各页 `<meta name="keywords">` 等 | 关键词集中在 `jyqd/app/utils/seo.js`，改词后需重新 `pnpm build` 并重启 jyqd |

上线后把 `NUXT_PUBLIC_SITE_URL` 设为备案域名，勿继续使用示例域名，否则搜索引擎收录的 sitemap / 结构化数据 URL 会错误。

## 五、部署后台静态站点（jyadmin）

1. 将 `jyadmin` 上传至 `/opt/jyqd/jyadmin`。
2. 安装依赖并构建：

```bash
cd /opt/jyqd/jyadmin
npm ci
npm run build
```

3. 将 `dist` 目录发布到 Nginx 静态站点目录，例如 `/var/www/jyadmin`。Vue Router 使用 history 模式，Nginx 需将页面路由回退到 `index.html`。
4. 后台 Axios 当前使用同源相对地址 `/api`。在 `admin.example.com` 上配置 `/api/` 反向代理到 NestJS；不要仅依赖 `.env.production` 中的 `VITE_API_BASE_URL`，当前请求模块使用的是固定的 `/api`。

## 六、Nginx 与 HTTPS

在 Nginx 中为三个域名分别配置 TLS 证书及 HTTP 到 HTTPS 跳转，并设置以下转发规则：

- `www.example.com`：`proxy_pass http://127.0.0.1:3002`，并转发 `Host`、`X-Real-IP`、`X-Forwarded-For`、`X-Forwarded-Proto` 等请求头。前台浏览器使用同源 `/api`，因此该站点也必须将 `/api/` 反代到 NestJS。
- `admin.example.com`：`root /var/www/jyadmin;`，页面使用 `try_files $uri $uri/ /index.html;`；`location /api/` 转发到 `http://127.0.0.1:3001/api/`。
- `api.example.com`：所有 `/api/` 请求转发到 `http://127.0.0.1:3001/api/`；`/api/docs` 是项目当前启用的 Swagger 文档路径，可在生产环境用访问控制限制其访问。
- API 反向代理需允许上传请求体，`client_max_body_size` 应不小于项目允许的图片上传大小。

### AI 对话 SSE（必须配置）

前台「在线咨询」使用 `POST /api/chat` 的 Server-Sent Events 流式输出。若 Nginx 开启缓冲/缓存，会出现长时间空白、一次性吐出整段文字或连接超时。

在**前台 `www.example.com` 的 Nginx `server` 块**中，将 API 同源代理到 NestJS。`/api/chat` 单独配置（放在通用 `/api/` 之前），同时配置其他 API 路径：

```nginx
location /api/chat {
    proxy_pass http://127.0.0.1:3001;   # 按实际上游调整
    proxy_set_header Host $host;
    proxy_set_header X-Real-IP $remote_addr;
    proxy_set_header X-Forwarded-For $proxy_add_x_forwarded_for;
    proxy_set_header X-Forwarded-Proto $scheme;

    # SSE必须加的配置
    proxy_http_version 1.1;
    proxy_set_header Connection '';
    proxy_cache off;          # 关闭缓存！开启会严重拖慢流式输出
    proxy_buffering off;       # 关闭缓冲区，核心！否则 nginx 攒数据
    proxy_read_timeout 180s;
    proxy_request_buffering off;
}

location /api/ {
    proxy_pass http://127.0.0.1:3001;
    proxy_http_version 1.1;
    proxy_set_header Host $host;
    proxy_set_header X-Real-IP $remote_addr;
    proxy_set_header X-Forwarded-For $proxy_add_x_forwarded_for;
    proxy_set_header X-Forwarded-Proto $scheme;
}
```

`proxy_pass` 不带 URI 后缀，NestJS 会收到原始 `/api/...` 路径。前台生产环境设置 `NUXT_PUBLIC_API_BASE=/api`；Nuxt SSR 则使用 `NUXT_API_PROXY` 指向后端地址（例如 `http://127.0.0.1:3001`），避免服务端渲染时请求相对路径失败。修改前端环境变量后需重新构建并重启 Nuxt。

可参考仓库内示例：

- [`deploy/nginx/snippets/sse-proxy.conf`](deploy/nginx/snippets/sse-proxy.conf)
- [`deploy/nginx/api.youjin.conf.example`](deploy/nginx/api.youjin.conf.example)
- [`deploy/nginx/admin.youjin.conf.example`](deploy/nginx/admin.youjin.conf.example)

配置完成后先运行 `nginx -t` 检查，再 reload Nginx。确认 ECS 上的 3002、3001 端口只供本机 Nginx 访问，不对公网开放。

## 七、首次登录和上线验收

- [ ] 检查 PM2 进程：`pm2 status`；检查日志：`pm2 logs jyhd`、`pm2 logs jyqd`。
- [ ] 确认 `https://api.example.com/api/docs` 可访问（若已限制访问，在 ECS 上使用本机 curl 检查 API）。
- [ ] 打开 `https://www.example.com`，检查首页、课程、机构、文章和搜索接口。
- [ ] 打开 `https://admin.example.com/admin/login`，使用 `.env` 设置的 `ADMIN_USERNAME` / `ADMIN_PASSWORD` 首次登录。
- [ ] 管理员账号会在首次登录时自动创建；如果数据库中已存在该用户名，修改 `ADMIN_PASSWORD` 不会重置其密码。首次登录后立即在后台账号设置中修改密码。
- [ ] `ADMIN_USERNAME` 与 `ADMIN_PASSWORD` 必须显式配置；未配置时不会使用内置默认管理员密码。
- [ ] 在后台测试图片上传，确认 OSS 凭证、Bucket 地域和 `APP_PUBLIC_URL` 正确，上传后的图片可公开访问。
- [ ] 测试表单线索提交、后台查看与状态修改；测试投诉建议提交及后台查看。
- [ ] **在线咨询：** 打开前台咨询弹框，确认流式打字（非整段一次性出现）；配置 `ARK_API_KEY` / `ARK_MODEL_ID`；Nginx SSE 已关缓冲。
- [ ] **AI 线索：** 留下手机或微信后点「结束对话」，后台「AI 线索」有记录且企微有通知（若配置了 `WECOM_WEBHOOK_URL`）；仅问好、无联系方式的会话不入库。
- [ ] **SEO：** 访问 `https://www.example.com/robots.txt`、`/sitemap.xml`，确认 Sitemap 域名为正式站；首页源码含 keywords / description / JSON-LD。
- [ ] 检查浏览器控制台无跨域、Mixed Content 或 404；API 的 `CORS_ORIGINS` 应精确列出前台和后台 HTTPS 域名。
- [ ] 配置 RDS 自动备份；至少备份数据库和部署配置。妥善保管 `.env`、RAM 凭证、JWT 密钥、方舟 Key 和 TLS 私钥。

## 八、常用维护命令

```bash
pm2 status
pm2 logs jyhd
pm2 logs jyqd
pm2 restart jyhd
pm2 restart jyqd
pm2 save
```

更新时先备份数据库和当前构建，再上传代码、安装依赖、构建并重启对应服务。不要在生产环境开启 TypeORM `synchronize`。
