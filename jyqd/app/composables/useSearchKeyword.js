const STORAGE_KEY = 'search_keyword'
const EXPIRES_KEY = 'search_keyword_expires'
const TTL_MS = 30 * 60 * 1000

const ENGINE_RULES = [
  { host: 'baidu.com', params: ['wd', 'word'], label: '百度搜索' },
  { host: 'sogou.com', params: ['query', 'keyword'], label: '搜狗搜索' },
  { host: 'so.com', params: ['q'], label: '360搜索' },
  { host: 'sm.cn', params: ['q', 'keyword'], label: '神马搜索' },
  { host: 'bing.com', params: ['q'], label: '必应搜索' },
  { host: 'cn.bing.com', params: ['q'], label: '必应搜索' },
  { host: 'google.com', params: ['q'], label: '谷歌搜索' },
  { host: 'google.com.hk', params: ['q'], label: '谷歌搜索' }
]

function matchEngine(referrer = '') {
  if (!referrer || typeof referrer !== 'string') return null
  return ENGINE_RULES.find(rule => referrer.includes(rule.host)) || null
}

function decodeKeyword(raw) {
  try {
    return decodeURIComponent(raw.replace(/\+/g, ' ')).trim()
  } catch {
    return String(raw).trim()
  }
}

/**
 * 从 referrer 提取具体关键词（有则返回，无则空串）
 */
export function extractSearchKeyword(referrer = '', engine = null) {
  const rule = engine || matchEngine(referrer)
  if (!rule) return ''

  for (const param of rule.params) {
    const match = referrer.match(new RegExp(`[?&]${param}=([^&]*)`))
    if (!match) continue
    const raw = match[1]
    if (!raw) continue
    return decodeKeyword(raw)
  }
  return ''
}

/**
 * 从 document.referrer 解析搜索来源：
 * - 有关键词 → 返回关键词
 * - 仅能识别搜索引擎 → 返回「百度搜索」等渠道名
 * - 非搜索来源 → 空串（提交后通知显示「直接访问」）
 */
export function getSearchKeyword(referrer = '') {
  const engine = matchEngine(referrer)
  if (!engine) return ''
  return extractSearchKeyword(referrer, engine) || engine.label
}

/**
 * 首次进入时捕获并写入 sessionStorage（30 分钟有效）
 */
export function captureSearchKeyword() {
  if (!import.meta.client) return

  const existing = getStoredSearchKeyword()
  if (existing) return existing

  const keyword = getSearchKeyword(document.referrer)
  if (!keyword) return ''

  try {
    sessionStorage.setItem(STORAGE_KEY, keyword)
    sessionStorage.setItem(EXPIRES_KEY, String(Date.now() + TTL_MS))
  } catch {
    // sessionStorage 不可用时忽略
  }
  return keyword
}

/**
 * 提交表单时读取已存储的关键词（过期则清空）
 */
export function getStoredSearchKeyword() {
  if (!import.meta.client) return ''

  try {
    const expires = Number(sessionStorage.getItem(EXPIRES_KEY) || 0)
    if (expires && Date.now() > expires) {
      sessionStorage.removeItem(STORAGE_KEY)
      sessionStorage.removeItem(EXPIRES_KEY)
      return ''
    }
    return sessionStorage.getItem(STORAGE_KEY) || ''
  } catch {
    return ''
  }
}

export function useSearchKeyword() {
  return {
    getSearchKeyword,
    extractSearchKeyword,
    captureSearchKeyword,
    getStoredSearchKeyword
  }
}
