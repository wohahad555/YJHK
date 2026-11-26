/**
 * 线索提交：统一组装契约字段并 POST /api/leads → jyhd
 */

function formatSubmittedAt(date = new Date()) {
  const pad = n => String(n).padStart(2, '0')
  return `${date.getFullYear()}-${pad(date.getMonth() + 1)}-${pad(date.getDate())} ${pad(date.getHours())}:${pad(date.getMinutes())}:${pad(date.getSeconds())}`
}

/** 按路由解析来源类型（与后端中文映射对应） */
function resolveSourceType(path = '/') {
  const p = String(path).split('?')[0] || '/'
  if (p === '/' || p === '') return 'home'
  if (p.startsWith('/course/')) return 'course'
  if (p.startsWith('/school/')) return 'school'
  if (p.startsWith('/article/')) return 'article'
  if (p === '/courses') return 'list'
  if (p === '/news') return 'news'
  if (p === '/schools') return 'schools'
  if (p.startsWith('/certificate')) return 'certificate'
  if (p.startsWith('/feedback')) return 'feedback'
  if (p.startsWith('/partner')) return 'partner'
  if (p.startsWith('/about')) return 'about'
  if (p.startsWith('/search')) return 'search'
  return null
}

function cleanDocumentTitle() {
  if (!import.meta.client || typeof document === 'undefined') return ''
  return String(document.title || '')
    .replace(/\s*[-|_｜]\s*优进好课.*$/u, '')
    .trim()
}

/**
 * @param {{ phone: string, course: string, sourcePage?: string, sourceTitle?: string, sourceType?: string }} input
 */
export async function submitLead(input) {
  const route = useRoute()
  const { courseName } = useConsult()
  const { getStoredSearchKeyword } = useSearchKeyword()
  const { submitLead: postLead } = useSiteApi()

  const sourcePage = input.sourcePage || route.fullPath || '/'
  const sourceType = input.sourceType || resolveSourceType(sourcePage)
  const sourceTitle = (
    input.sourceTitle
    || courseName.value
    || cleanDocumentTitle()
    || input.course
    || ''
  ).trim()

  const body = {
    phone: (input.phone || '').trim(),
    course: (input.course || '').trim(),
    source_page: sourcePage,
    source_title: sourceTitle || undefined,
    source_type: sourceType || undefined,
    search_keyword: getStoredSearchKeyword(),
    referrer: import.meta.client ? (document.referrer || '') : '',
    submitted_at: formatSubmittedAt()
  }

  try {
    const data = await postLead(body)
    return { ok: true, data }
  } catch (err) {
    const message = err?.data?.message
      || err?.statusMessage
      || err?.message
      || '提交失败，请稍后重试'
    return { ok: false, error: message }
  }
}

export function useLeadSubmit() {
  return { submitLead }
}
