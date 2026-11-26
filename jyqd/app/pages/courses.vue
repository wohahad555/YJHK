<script setup>
import { PAGE_KEYWORDS } from '~/utils/seo'

const route = useRoute()
const router = useRouter()
const { fetchCourses, fetchOptions } = useSiteApi()

useSeoMeta({
  title: '课程列表 - 优进好课',
  description: '优进好课课程列表页，按学历提升、职业资格、技能培训、K12辅导、语言培训等分类筛选课程，支持按上课形式排序。',
  keywords: PAGE_KEYWORDS.courses,
  ogTitle: '课程列表 - 优进好课',
  ogDescription: '按学历提升、职业资格、技能培训等分类筛选课程，支持线上线下形式筛选与免费咨询。'
})

const PAGE_SIZE = 12
const sortOptions = ['综合', '人气', '最新']

const { data: options } = await useAsyncData('courses-page-options', () => fetchOptions(), {
  default: () => ({ courseCategories: [], modes: [] })
})

const filterCategories = computed(() => ['全部', ...(options.value?.courseCategories || [])])
const filterModes = computed(() => ['不限', ...(options.value?.modes || [])])

const keyword = computed(() => {
  const q = route.query.q
  return typeof q === 'string' ? q.trim() : ''
})

const { data: courseRes } = await useAsyncData(
  () => `courses-page-list-${keyword.value}`,
  () => fetchCourses({
    page: 1,
    pageSize: 50,
    ...(keyword.value ? { keyword: keyword.value } : {})
  }),
  {
    watch: [keyword],
    default: () => ({ list: [], total: 0 })
  }
)

const courses = computed(() => courseRes.value?.list || [])

const category = ref('全部')
const mode = ref('不限')
const sort = ref('综合')
const page = ref(1)
const mobileFilterOpen = ref(false)

function syncFromQuery() {
  const qCategory = route.query.category
  const qTag = route.query.tag
  const qMode = route.query.mode
  const qSort = route.query.sort
  const qPage = Number(route.query.page) || 1

  if (typeof qCategory === 'string' && filterCategories.value.includes(qCategory)) {
    category.value = qCategory
  } else if (typeof qTag === 'string') {
    const matched = courses.value.find(c =>
      c.tags?.includes(qTag) || c.title.includes(qTag) || c.category === qTag
    )
    category.value = matched?.category && filterCategories.value.includes(matched.category)
      ? matched.category
      : '全部'
  } else {
    category.value = '全部'
  }

  mode.value = typeof qMode === 'string' && filterModes.value.includes(qMode) ? qMode : '不限'
  sort.value = typeof qSort === 'string' && sortOptions.includes(qSort) ? qSort : '综合'
  page.value = Math.max(1, qPage)
}

syncFromQuery()

watch(() => route.query, () => {
  syncFromQuery()
})

watch(filterCategories, () => syncFromQuery())

function pushQuery(extra = {}) {
  const query = { ...route.query, ...extra }

  if (category.value === '全部') delete query.category
  else query.category = category.value

  if (mode.value === '不限') delete query.mode
  else query.mode = mode.value

  delete query.region

  if (sort.value === '综合') delete query.sort
  else query.sort = sort.value

  if (page.value <= 1) delete query.page
  else query.page = String(page.value)

  // tag / q 在主动筛选后清掉，避免与 category 冲突
  if ('category' in extra || 'mode' in extra || 'reset' in extra) {
    delete query.tag
  }

  router.replace({ query })
}

const tag = computed(() => {
  const t = route.query.tag
  return typeof t === 'string' ? t.trim() : ''
})

const filteredCourses = computed(() => {
  let list = [...courses.value]

  if (category.value !== '全部') {
    list = list.filter(c => c.category === category.value)
  }
  if (mode.value !== '不限') {
    list = list.filter(c => c.mode === mode.value)
  }
  if (keyword.value) {
    const k = keyword.value.toLowerCase()
    list = list.filter(c =>
      c.title.toLowerCase().includes(k)
      || (c.schoolName || '').toLowerCase().includes(k)
      || c.tags?.some(t => t.toLowerCase().includes(k))
    )
  }
  if (tag.value && !route.query.category) {
    list = list.filter(c =>
      c.tags?.includes(tag.value)
      || c.title.includes(tag.value)
      || c.category === tag.value
    )
  }

  if (sort.value === '人气') {
    list.sort((a, b) => b.students - a.students)
  } else if (sort.value === '最新') {
    list.sort((a, b) => b.id - a.id)
  } else {
    list.sort((a, b) => b.students - a.students)
  }

  return list
})

const totalPages = computed(() => Math.max(1, Math.ceil(filteredCourses.value.length / PAGE_SIZE)))

const pagedCourses = computed(() => {
  const start = (page.value - 1) * PAGE_SIZE
  return filteredCourses.value.slice(start, start + PAGE_SIZE)
})

watch(filteredCourses, () => {
  if (page.value > totalPages.value) {
    page.value = 1
    pushQuery({ page: 1 })
  }
})

function setCategory(val) {
  category.value = val
  page.value = 1
  pushQuery({ category: val, page: 1 })
}

function setMode(val) {
  mode.value = val
  page.value = 1
  pushQuery({ mode: val, page: 1 })
}

function setSort(val) {
  sort.value = val
  page.value = 1
  pushQuery({ sort: val, page: 1 })
}

function setPage(val) {
  page.value = val
  pushQuery({ page: val })
  if (import.meta.client) {
    window.scrollTo({ top: 0, behavior: 'smooth' })
  }
}

function resetFilters() {
  category.value = '全部'
  mode.value = '不限'
  sort.value = '综合'
  page.value = 1
  router.replace({
    query: keyword.value ? { q: keyword.value } : {}
  })
}
</script>

<template>
  <main class="container-page pt-5 pb-14">
    <nav
      class="flex items-center gap-1.5 text-[13px] text-muted"
      aria-label="面包屑"
    >
      <NuxtLink
        to="/"
        class="transition hover:text-brand-500"
      >
        首页
      </NuxtLink>
      <UIcon
        name="i-lucide-chevron-right"
        class="size-3"
      />
      <span class="text-body">课程列表</span>
    </nav>

    <div class="mt-4">
      <h1 class="h1 text-ink">
        全部课程
      </h1>
      <p class="mt-2 text-[14px] text-body">
        共 {{ filteredCourses.length }} 门课程
        <template v-if="keyword">
          ，关键词「{{ keyword }}」
        </template>
        <template v-else-if="tag && category === '全部'">
          ，标签「{{ tag }}」
        </template>
        ，来自平台已认证机构
      </p>
    </div>

    <div class="mt-5 flex gap-5">
      <aside class="hidden w-[240px] shrink-0 lg:block">
        <div class="sticky top-20">
          <CourseFilter
            :categories="filterCategories"
            :modes="filterModes"
            :category="category"
            :mode="mode"
            @update:category="setCategory"
            @update:mode="setMode"
            @reset="resetFilters"
          />
        </div>
      </aside>

      <div class="min-w-0 flex-1">
        <div class="card flex flex-wrap items-center justify-between gap-3 p-4">
          <div class="flex flex-wrap items-center gap-1">
            <button
              type="button"
              class="tab lg:hidden"
              :class="{ 'is-active': mobileFilterOpen }"
              @click="mobileFilterOpen = !mobileFilterOpen"
            >
              筛选
            </button>
            <button
              v-for="item in sortOptions"
              :key="item"
              type="button"
              class="tab"
              :class="{ 'is-active': sort === item }"
              @click="setSort(item)"
            >
              {{ item }}
            </button>
          </div>
          <span class="t-aux">共 {{ filteredCourses.length }} 门课程</span>
        </div>

        <div
          v-if="mobileFilterOpen"
          class="mt-4 lg:hidden"
        >
          <CourseFilter
            :categories="filterCategories"
            :modes="filterModes"
            :category="category"
            :mode="mode"
            @update:category="setCategory"
            @update:mode="setMode"
            @reset="resetFilters"
          />
        </div>

        <div
          v-if="pagedCourses.length"
          class="mt-4 grid grid-cols-1 gap-4 sm:grid-cols-2 xl:grid-cols-3"
        >
          <CourseCard
            v-for="course in pagedCourses"
            :key="course.id"
            :course="course"
            variant="compact"
          />
        </div>

        <div
          v-else
          class="card mt-4 px-6 py-16 text-center"
        >
          <p class="text-[15px] text-body">
            {{ keyword ? `没有找到「${keyword}」相关课程` : '暂无符合条件的课程' }}
          </p>
          <button
            type="button"
            class="btn-secondary mt-4"
            @click="resetFilters"
          >
            重置筛选
          </button>
        </div>

        <CoursePagination
          :page="page"
          :total-pages="totalPages"
          @update:page="setPage"
        />
      </div>
    </div>
  </main>
</template>
