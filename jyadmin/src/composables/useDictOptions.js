import { reactive, ref } from 'vue'
import { getOptions } from '@/api/dicts'

const FALLBACK = {
  course_category: [
    '学历提升',
    '职业资格',
    '技能培训',
    'K12辅导',
    '语言培训',
    '兴趣特长',
    '留学服务',
    '考研培训',
  ].map((v) => ({ label: v, value: v })),
  school_category: [
    '学历教育机构',
    '职业教育机构',
    'K12辅导机构',
    '语言培训机构',
    '兴趣特长机构',
    '留学中介',
  ].map((v) => ({ label: v, value: v })),
  region: ['全国', '北京', '上海', '广州', '深圳', '杭州', '成都', '武汉', '西安', '南京', '重庆'].map(
    (v) => ({ label: v, value: v }),
  ),
  course_mode: ['线下面授', '线上直播', '线上录播'].map((v) => ({
    label: v,
    value: v,
  })),
  article_category: ['报考指南', '政策解读', '平台动态', '行业新闻'].map((v) => ({
    label: v,
    value: v,
  })),
  school_tag: ['成人高考', '专升本', '自考', '教师资格', '电工证', '雅思', '二建', '初级会计'].map(
    (v) => ({ label: v, value: v }),
  ),
}

const cache = reactive({ ...FALLBACK })
const loaded = ref(false)
let loadingPromise = null

export async function loadDictOptions(force = false) {
  if (loaded.value && !force) return cache
  if (loadingPromise && !force) return loadingPromise

  loadingPromise = getOptions()
    .then((data) => {
      if (data && typeof data === 'object') {
        Object.keys(FALLBACK).forEach((key) => {
          if (Array.isArray(data[key]) && data[key].length) {
            cache[key] = data[key]
          }
        })
      }
      loaded.value = true
      return cache
    })
    .catch(() => cache)
    .finally(() => {
      loadingPromise = null
    })

  return loadingPromise
}

export function useDictOptions() {
  return {
    options: cache,
    loaded,
    loadDictOptions,
    withAll(list = []) {
      return [{ label: '全部', value: '' }, ...list]
    },
  }
}

export default cache
