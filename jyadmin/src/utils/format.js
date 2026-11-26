import dayjs from 'dayjs'

export function maskPhone(phone = '') {
  const value = String(phone)
  if (value.length < 7) return value
  return `${value.slice(0, 3)}****${value.slice(-4)}`
}

export function formatDateTime(value, pattern = 'YYYY-MM-DD HH:mm') {
  if (!value) return '-'
  return dayjs(value).format(pattern)
}

export function formatDate(value) {
  return formatDateTime(value, 'YYYY-MM-DD')
}

const SOURCE_TYPE_MAP = {
  course: '课程详情页',
  school: '机构详情页',
  article: '文章详情页',
  list: '列表页',
  home: '首页',
  课程详情页: '课程详情页',
  机构详情页: '机构详情页',
  文章详情页: '文章详情页',
  列表页: '列表页',
  首页: '首页',
}

export function formatSourceType(type) {
  if (!type) return '-'
  return SOURCE_TYPE_MAP[type] || type
}

export function formatKeyword(keyword) {
  return keyword ? keyword : '直接访问'
}
