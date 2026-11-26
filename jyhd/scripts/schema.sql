-- 优进好课 / 优进HK 全量建表脚本（与当前 Nest 实体一致）
-- 用法：先选中你的业务库再导入，例如生产库名为 yjhk：
--   mysql -u用户 -p -D yjhk < scripts/schema.sql
-- 或在宝塔 / Navicat 中打开本文件执行。
-- 全部使用 IF NOT EXISTS，可重复执行；不会删数据。

SET NAMES utf8mb4;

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
  `school_id` BIGINT NULL,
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

-- 已有库：允许课程不关联机构（可重复执行）
ALTER TABLE `courses` MODIFY COLUMN `school_id` BIGINT NULL;

CREATE TABLE IF NOT EXISTS `site_settings` (
  `id` BIGINT NOT NULL,
  `require_school` TINYINT NOT NULL DEFAULT 0,
  `updated_at` DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
  PRIMARY KEY (`id`)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

INSERT IGNORE INTO `site_settings` (`id`, `require_school`) VALUES (1, 0);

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

-- 报错 Table 'xxx.dict_items' doesn't exist 时，缺的就是这张表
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
