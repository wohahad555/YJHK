/** 全站 SEO：品牌与业务关键词（便于百度等搜索引擎抓取） */

export const SITE_NAME = "优进好课";

/** 默认站点域名（生产请用 NUXT_PUBLIC_SITE_URL 覆盖） */
export const DEFAULT_SITE_URL = "https://www.qihang.com";

export const SITE_DEFAULT_TITLE =
  "优进好课 - 学历提升_职业资格_技能培训课程咨询";

export const SITE_DEFAULT_DESCRIPTION =
  "优进好课是课程与机构展示平台，覆盖学历提升、职业资格、技能培训、K12辅导、语言培训、留学服务等品类，提供课程查询、机构对比与免费咨询。";

/** 首页专用 SEO 标题 */
export const HOME_TITLE = "找培训选机构_职业技能与兴趣课程平台-优进好课";

/** 首页专用 SEO 描述 */
export const HOME_DESCRIPTION =
  "优进好课是面向学习者的培训选课平台，汇集职业技能、考证提升、兴趣学习等多类课程。按学习目标匹配正规机构，免费对比课程与报价。机构可入驻合作，按有效报名结算。";

/** 全站核心关键词 */
export const SITE_CORE_KEYWORDS = [
  "优进好课",
  "优进HK",
  "课程咨询",
  "培训课程",
  "课程报名",
  "学历提升",
  "成人高考",
  "自考",
  "专升本",
  "国家开放大学",
  "职业资格",
  "技能培训",
  "K12辅导",
  "语言培训",
  "兴趣特长",
  "留学服务",
  "考研培训",
  "培训机构",
  "在线教育",
  "证书查询",
  "免费咨询",
].join(",");

/** 分页面关键词（按页面侧重配置） */
export const PAGE_KEYWORDS = {
  home: [
    "找培训",
    "选机构",
    "代招生平台",
    "职业技能培训",
    "兴趣课程",
    "优进好课",
  ].join(","),
  courses: [
    "课程列表",
    "培训课程大全",
    "学历提升课程",
    "职业资格考试培训",
    "技能培训班",
    "线上课",
    "线下课",
    "优进好课",
  ].join(","),
  schools: [
    "合作机构",
    "培训机构",
    "教育机构入驻",
    "学历教育机构",
    "职业教育机构",
    "优进好课",
  ].join(","),
  news: [
    "教育资讯",
    "报考指南",
    "政策解读",
    "学历提升政策",
    "职业资格考试动态",
    "优进好课",
  ].join(","),
  about: ["优进好课平台介绍", "课程展示平台", "机构对比", "免费课程咨询"].join(
    ",",
  ),
  partner: [
    "机构入驻",
    "培训机构招商",
    "教育平台合作",
    "课程上架",
    "生源合作",
    "优进好课",
  ].join(","),
  certificate: [
    "证书查询",
    "学信网",
    "学历证书查询",
    "职业资格证查询",
    "报考指引",
    "优进好课",
  ].join(","),
  feedback: ["投诉建议", "服务反馈", "优进好课客服"].join(","),
  search: ["课程搜索", "机构搜索", "培训搜索", "优进好课"].join(","),
};

/**
 * 合并去重关键词
 * @param {...string} parts
 */
export function joinKeywords(...parts) {
  const set = new Set();
  for (const part of parts) {
    String(part || "")
      .split(/[,，、|]/)
      .map((s) => s.trim())
      .filter(Boolean)
      .forEach((k) => set.add(k));
  }
  return [...set].slice(0, 30).join(",");
}

/**
 * Strip markup, normalize whitespace, and truncate text for SEO metadata.
 * @param {unknown} value
 * @param {number} maxLength
 */
export function normalizeSeoText(value, maxLength = 160) {
  const limit = Number.isFinite(maxLength) ? Math.max(0, Math.floor(maxLength)) : 160;
  const text = String(value ?? "")
    .replace(/<!--[\s\S]*?-->/g, " ")
    .replace(/<script\b[^>]*>[\s\S]*?<\/script\s*>/gi, " ")
    .replace(/<style\b[^>]*>[\s\S]*?<\/style\s*>/gi, " ")
    .replace(/<[^>]*>/g, " ")
    .replace(/&nbsp;|&#160;/gi, " ")
    .replace(/\s+/g, " ")
    .trim();

  return Array.from(text).slice(0, limit).join("");
}

/**
 * 详情页动态关键词
 * @param {{ title?: string, category?: string, tags?: string[] | string, extras?: string[] }} opts
 */
export function buildDetailKeywords(opts = {}) {
  const { title, category, tags = [], extras = [] } = opts;
  const tagList = Array.isArray(tags) ? tags : String(tags || "").split(/[,，、|]/);
  return joinKeywords(
    SITE_NAME,
    "优进HK",
    category,
    title,
    ...tagList,
    ...extras,
    "课程咨询",
    "报名咨询",
  );
}
