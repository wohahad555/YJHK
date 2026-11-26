-- dict_items 默认字典数据（与 jyhd DictsService.DEFAULT_DICTS 一致）
-- 先确保已建表：执行 schema.sql
-- 用法：mysql -u用户 -p -D yjhk < scripts/dict_items_seed.sql
-- 依赖唯一索引 (type, value)：重复导入会跳过已有行

SET NAMES utf8mb4;

INSERT IGNORE INTO `dict_items` (`type`, `label`, `value`, `sort`, `enabled`) VALUES
-- 课程分类 course_category
('course_category', '学历提升', '学历提升', 1, 1),
('course_category', '职业资格', '职业资格', 2, 1),
('course_category', '技能培训', '技能培训', 3, 1),
('course_category', 'K12辅导', 'K12辅导', 4, 1),
('course_category', '语言培训', '语言培训', 5, 1),
('course_category', '兴趣特长', '兴趣特长', 6, 1),
('course_category', '留学服务', '留学服务', 7, 1),
('course_category', '考研培训', '考研培训', 8, 1),

-- 机构分类 school_category
('school_category', '学历教育机构', '学历教育机构', 1, 1),
('school_category', '职业教育机构', '职业教育机构', 2, 1),
('school_category', 'K12辅导机构', 'K12辅导机构', 3, 1),
('school_category', '语言培训机构', '语言培训机构', 4, 1),
('school_category', '兴趣特长机构', '兴趣特长机构', 5, 1),
('school_category', '留学中介', '留学中介', 6, 1),

-- 地区 region
('region', '全国', '全国', 1, 1),
('region', '北京', '北京', 2, 1),
('region', '上海', '上海', 3, 1),
('region', '广州', '广州', 4, 1),
('region', '深圳', '深圳', 5, 1),
('region', '杭州', '杭州', 6, 1),
('region', '成都', '成都', 7, 1),
('region', '武汉', '武汉', 8, 1),
('region', '西安', '西安', 9, 1),
('region', '南京', '南京', 10, 1),
('region', '重庆', '重庆', 11, 1),

-- 上课形式 course_mode
('course_mode', '线下面授', '线下面授', 1, 1),
('course_mode', '线上直播', '线上直播', 2, 1),
('course_mode', '线上录播', '线上录播', 3, 1),

-- 文章分类 article_category
('article_category', '报考指南', '报考指南', 1, 1),
('article_category', '政策解读', '政策解读', 2, 1),
('article_category', '平台动态', '平台动态', 3, 1),
('article_category', '行业新闻', '行业新闻', 4, 1),

-- 机构主营标签 school_tag
('school_tag', '成人高考', '成人高考', 1, 1),
('school_tag', '专升本', '专升本', 2, 1),
('school_tag', '自考', '自考', 3, 1),
('school_tag', '教师资格', '教师资格', 4, 1),
('school_tag', '电工证', '电工证', 5, 1),
('school_tag', '雅思', '雅思', 6, 1),
('school_tag', '二建', '二建', 7, 1),
('school_tag', '初级会计', '初级会计', 8, 1);
