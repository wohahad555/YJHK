import { normalizeSeoText } from './seo'

function splitCsv(value) {
  if (Array.isArray(value)) return value.filter(Boolean)
  if (!value) return []
  return String(value).split(/[,，]/).map(s => s.trim()).filter(Boolean)
}

function logoLetter(name, logo) {
  if (logo && !/^https?:\/\//i.test(logo) && logo.length <= 2) return logo
  return (name || '机').slice(0, 1)
}

function yearsFromFounded(foundedYear) {
  if (!foundedYear) return 0
  const y = Number(foundedYear)
  if (!y) return 0
  return Math.max(0, new Date().getFullYear() - y)
}

const GRADIENTS = [
  'linear-gradient(135deg, #1b3a5c, #2e5d8c)',
  'linear-gradient(135deg, #234b74, #356994)',
  'linear-gradient(135deg, #16304c, #2a557f)'
]

export function mapSchool(item) {
  if (!item) return null
  const name = item.name || ''
  return {
    id: item.id,
    name,
    logo: item.logo || null,
    logoText: logoLetter(name, item.logo),
    verified: Number(item.verified) === 1,
    courses: item.courseCount ?? 0,
    years: yearsFromFounded(item.foundedYear),
    category: item.category || '',
    region: item.region || '',
    tags: splitCsv(item.mainTags),
    description: item.description || '',
    intro: item.intro || item.description || '',
    seoTitle: item.seoTitle || '',
    seoDescription: item.seoDescription || '',
    seoKeywords: item.seoKeywords || '',
    studentsServed: item.studentCount ?? 0,
    phone: item.phone || '',
    email: item.email || '',
    address: item.address || '',
    hours: item.businessHours || '',
    certs: Array.isArray(item.certs) && item.certs.length
      ? item.certs
      : ['营业执照', '办学许可证'],
    contactName: item.contactName || '',
    foundedYear: item.foundedYear || null,
    gradient: GRADIENTS[Number(item.id || 0) % GRADIENTS.length]
  }
}

export function mapCourse(item) {
  if (!item) return null
  const school = item.school || {}
  const schoolName = school.name || item.schoolName || ''
  const audienceRaw = item.targetAudience || ''
  const audience = Array.isArray(audienceRaw)
    ? audienceRaw
    : String(audienceRaw)
        .split(/\n|；|;/)
        .map(s => s.trim())
        .filter(Boolean)

  let outline = []
  if (Array.isArray(item.syllabus)) {
    outline = item.syllabus.map(row =>
      typeof row === 'string'
        ? { title: row, content: '' }
        : { title: row?.title || '', content: row?.content || '' }
    ).filter(row => row.title)
  }

  let teachers = []
  if (Array.isArray(item.teachers)) {
    teachers = item.teachers.map(row =>
      typeof row === 'string'
        ? { name: row, subject: '', bio: '' }
        : {
            name: row?.name || '',
            subject: row?.subject || '',
            bio: row?.bio || ''
          }
    ).filter(row => row.name)
  }

  return {
    id: item.id,
    title: item.title,
    schoolId: item.schoolId || school.id || null,
    schoolName,
    schoolLogo: schoolName ? logoLetter(schoolName, school.logo) : '',
    schoolLogoUrl: school.logo && /^https?:\/\//i.test(school.logo) ? school.logo : null,
    category: item.category || '',
    region: item.region || '',
    mode: item.mode || '',
    students: item.students ?? 0,
    tags: splitCsv(item.tags),
    badge: item.badge || '',
    cover: item.cover || '',
    summary: normalizeSeoText(item.summary, 120)
      || normalizeSeoText(item.description, 120)
      || '',
    description: item.description || '',
    seoTitle: item.seoTitle || '',
    seoDescription: item.seoDescription || '',
    seoKeywords: item.seoKeywords || '',
    deadlineText: item.deadlineText || item.badge || '热招中',
    features: Array.isArray(item.features) ? item.features : splitCsv(item.features),
    audience,
    outline,
    teachers,
    status: item.status,
    gradient: GRADIENTS[Number(item.id || 0) % GRADIENTS.length]
  }
}

export function mapArticle(item) {
  if (!item) return null
  const published = item.publishedAt || item.createdAt
  const date = published
    ? String(published).slice(0, 10)
    : ''
  return {
    id: item.id,
    title: item.title,
    category: item.category || '',
    summary: item.summary || '',
    content: item.content || '',
    seoTitle: item.seoTitle || '',
    seoDescription: item.seoDescription || '',
    seoKeywords: item.seoKeywords || '',
    cover: item.cover || '',
    author: item.author || '优进好课编辑部',
    views: item.views ?? 0,
    date,
    publishedAt: item.publishedAt,
    gradient: GRADIENTS[Number(item.id || 0) % GRADIENTS.length]
  }
}

export function mapBanner(item) {
  if (!item) return null
  return {
    id: item.id,
    title: item.title,
    image: item.image || ''
  }
}

export function mapOptions(grouped) {
  const pick = type => (grouped?.[type] || []).map(o => o.label || o.value)
  return {
    courseCategories: pick('course_category'),
    schoolCategories: pick('school_category'),
    regions: pick('region'),
    modes: pick('course_mode'),
    articleCategories: pick('article_category'),
    schoolTags: pick('school_tag'),
    raw: grouped || {}
  }
}
