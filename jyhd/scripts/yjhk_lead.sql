-- AI 客服线索表（优进 HK）
CREATE TABLE IF NOT EXISTS `yjhk_lead` (
  `id` bigint NOT NULL AUTO_INCREMENT,
  `name` varchar(50) NOT NULL DEFAULT '无',
  `phone` varchar(30) NOT NULL DEFAULT '无',
  `wechat` varchar(80) NOT NULL DEFAULT '无',
  `area` varchar(100) NOT NULL DEFAULT '无',
  `remark` text NOT NULL,
  `channel` varchar(100) NOT NULL DEFAULT '优进HK网站AI客服',
  `session_id` varchar(64) DEFAULT NULL,
  `status` varchar(20) NOT NULL DEFAULT '待跟进',
  `chat_history` mediumtext,
  `archive_reason` varchar(20) DEFAULT NULL,
  `create_time` datetime(6) NOT NULL DEFAULT CURRENT_TIMESTAMP(6),
  `updated_at` datetime(6) NOT NULL DEFAULT CURRENT_TIMESTAMP(6) ON UPDATE CURRENT_TIMESTAMP(6),
  PRIMARY KEY (`id`),
  UNIQUE KEY `UQ_yjhk_lead_session_id` (`session_id`),
  KEY `IDX_yjhk_lead_phone` (`phone`),
  KEY `IDX_yjhk_lead_status` (`status`)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4;

-- 若表已存在，可执行以下增量（忽略已存在列的错误）
-- ALTER TABLE yjhk_lead ADD COLUMN session_id varchar(64) DEFAULT NULL;
-- ALTER TABLE yjhk_lead ADD COLUMN status varchar(20) NOT NULL DEFAULT '待跟进';
-- ALTER TABLE yjhk_lead ADD COLUMN chat_history mediumtext;
-- ALTER TABLE yjhk_lead ADD COLUMN archive_reason varchar(20) DEFAULT NULL;
-- ALTER TABLE yjhk_lead ADD COLUMN updated_at datetime(6) NOT NULL DEFAULT CURRENT_TIMESTAMP(6) ON UPDATE CURRENT_TIMESTAMP(6);
-- ALTER TABLE yjhk_lead ADD UNIQUE KEY UQ_yjhk_lead_session_id (session_id);
