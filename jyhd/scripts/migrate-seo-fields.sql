-- Run once against an existing database to add editable SEO metadata fields.
-- New installations already receive these fields from schema.sql.

ALTER TABLE `courses`
  ADD COLUMN `seo_title` VARCHAR(60) NULL,
  ADD COLUMN `seo_description` VARCHAR(160) NULL,
  ADD COLUMN `seo_keywords` VARCHAR(500) NULL;

ALTER TABLE `schools`
  ADD COLUMN `seo_title` VARCHAR(60) NULL,
  ADD COLUMN `seo_description` VARCHAR(160) NULL,
  ADD COLUMN `seo_keywords` VARCHAR(500) NULL;

ALTER TABLE `articles`
  ADD COLUMN `seo_title` VARCHAR(60) NULL,
  ADD COLUMN `seo_description` VARCHAR(160) NULL,
  ADD COLUMN `seo_keywords` VARCHAR(500) NULL;
