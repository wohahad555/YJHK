<script setup>
import { PAGE_KEYWORDS } from '~/utils/seo'

const route = useRoute()
const router = useRouter()
const { fetchSchools, fetchOptions } = useSiteApi()

useSeoMeta({
  title: '合作机构 - 优进好课',
  description: '优进好课合作机构列表，覆盖学历教育、职业教育、K12辅导、语言培训、兴趣特长、留学服务等类型，全部机构已通过平台资质审核。',
  keywords: PAGE_KEYWORDS.schools,
  ogTitle: '合作机构 - 优进好课',
  ogDescription: '严选合作培训机构，覆盖学历、职业资格、K12、语言与留学等方向。'
})

const PAGE_SIZE = 8
const sortOptions = ['综合', '课程数', '最新入驻']

const { data: options } = await useAsyncData('schools-page-options', () => fetchOptions(), {
  default: () => ({ schoolCategories: [], schoolTags: [] })
})

const schoolCategories = computed(() => ['全部', ...(options.value?.schoolCategories || [])])
const schoolTagFilters = computed(() => ['不限', ...(options.value?.schoolTags || [])])

const keyword = computed(() => {
  const q = route.query.q
  return typeof q === 'string' ? q.trim() : ''
})

const { data: schoolRes } = await useAsyncData(
  () => `schools-page-list-${keyword.value}`,
  () => fetchSchools({
    page: 1,
    pageSize: 50,
    ...(keyword.value ? { keyword: keyword.value } : {})
  }),
  {
    watch: [keyword],
    default: () => ({ list: [], total: 0 })
  }
)

const schools = computed(() => schoolRes.value?.list || [])

const category = ref('全部')
const tag = ref('不限')
const sort = ref('综合')
const page = ref(1)

function syncFromQuery() {
  const qCategory = route.query.category
  const qTag = route.query.tag
  const qSort = route.query.sort
  const qPage = Number(route.query.page) || 1

  category.value = typeof qCategory === 'string' && schoolCategories.value.includes(qCategory)
    ? qCategory
    : '全部'
  tag.value = typeof qTag === 'string' && schoolTagFilters.value.includes(qTag)
    ? qTag
    : '不限'
  sort.value = typeof qSort === 'string' && sortOptions.includes(qSort)
    ? qSort
    : '综合'
  page.value = Math.max(1, qPage)
}

syncFromQuery()
watch(() => route.query, syncFromQuery)
watch(schoolCategories, syncFromQuery)

function pushQuery() {
  const query = { ...route.query }

  if (category.value === '全部') delete query.category
  else query.category = category.value

  delete query.region

  if (tag.value === '不限') delete query.tag
  else query.tag = tag.value

  if (sort.value === '综合') delete query.sort
  else query.sort = sort.value

  if (page.value <= 1) delete query.page
  else query.page = String(page.value)

  router.replace({ query })
}

const filteredSchools = computed(() => {
  let list = [...schools.value]

  if (category.value !== '全部') {
    list = list.filter(s => s.category === category.value)
  }
  if (tag.value !== '不限') {
    list = list.filter(s => s.tags?.includes(tag.value))
  }
  if (keyword.value) {
    const k = keyword.value.toLowerCase()
    list = list.filter(s =>
      s.name.toLowerCase().includes(k)
      || s.tags?.some(t => t.toLowerCase().includes(k))
      || s.category?.toLowerCase().includes(k)
      || s.description?.toLowerCase().includes(k)
    )
  }

  if (sort.value === '课程数') {
    list.sort((a, b) => b.courses - a.courses)
  } else if (sort.value === '最新入驻') {
    list.sort((a, b) => b.id - a.id)
  } else {
    list.sort((a, b) => Number(b.verified) - Number(a.verified) || b.courses - a.courses)
  }

  return list
})

const totalPages = computed(() => Math.max(1, Math.ceil(filteredSchools.value.length / PAGE_SIZE)))

const pagedSchools = computed(() => {
  const start = (page.value - 1) * PAGE_SIZE
  return filteredSchools.value.slice(start, start + PAGE_SIZE)
})

watch(filteredSchools, () => {
  if (page.value > totalPages.value) {
    page.value = 1
    pushQuery()
  }
})

function setCategory(val) {
  category.value = val
  page.value = 1
  pushQuery()
}

function setTag(val) {
  tag.value = val
  page.value = 1
  pushQuery()
}

function setSort(val) {
  sort.value = val
  page.value = 1
  pushQuery()
}

function setPage(val) {
  page.value = val
  pushQuery()
  if (import.meta.client) {
    window.scrollTo({ top: 0, behavior: 'smooth' })
  }
}

function resetFilters() {
  category.value = '全部'
  tag.value = '不限'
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
      <span class="text-body">合作机构</span>
    </nav>

    <div class="mt-4 flex flex-col gap-3 sm:flex-row sm:items-end sm:justify-between">
      <div>
        <h1 class="h1 text-ink">
          合作机构
        </h1>
        <p class="mt-2 text-[14px] text-body">
          共 {{ filteredSchools.length }} 家机构
          <template v-if="keyword">
            ，关键词「{{ keyword }}」
          </template>
          ，全部已通过平台资质审核
        </p>
      </div>
      <button
        type="button"
        class="self-start text-[13px] text-brand-500 transition hover:underline sm:self-auto"
        @click="resetFilters"
      >
        重置筛选
      </button>
    </div>

    <!-- 顶栏筛选（名录感，区别于课程左栏） -->
    <section class="card mt-5 space-y-4 p-4 sm:p-5">
      <div class="flex flex-col gap-2 sm:flex-row sm:items-start">
        <span class="w-16 shrink-0 pt-1 text-[13px] font-medium text-ink">类型</span>
        <div class="flex flex-wrap gap-1.5">
          <button
            v-for="item in schoolCategories"
            :key="item"
            type="button"
            class="chip cursor-pointer"
            :class="category === item ? '!bg-brand-500 !text-white' : ''"
            @click="setCategory(item)"
          >
            {{ item === '全部' ? '全部类型' : item.replace(/机构$|中介$/, '') }}
          </button>
        </div>
      </div>

      <div class="flex flex-col gap-2 border-t border-line pt-4 sm:flex-row sm:items-start">
        <span class="w-16 shrink-0 pt-1 text-[13px] font-medium text-ink">主营</span>
        <div class="flex flex-wrap gap-1.5">
          <button
            v-for="item in schoolTagFilters"
            :key="item"
            type="button"
            class="chip cursor-pointer"
            :class="tag === item ? '!bg-brand-500 !text-white' : ''"
            @click="setTag(item)"
          >
            {{ item }}
          </button>
        </div>
      </div>
    </section>

    <!-- 排序 + 列表 -->
    <div class="card mt-4 flex flex-wrap items-center justify-between gap-3 p-4">
      <div class="flex flex-wrap items-center gap-1">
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
      <span class="t-aux">共 {{ filteredSchools.length }} 家机构</span>
    </div>

    <div
      v-if="pagedSchools.length"
      class="mt-4 flex flex-col gap-3"
    >
      <SchoolCard
        v-for="school in pagedSchools"
        :key="school.id"
        :school="school"
        variant="row"
      />
    </div>

    <div
      v-else
      class="card mt-4 px-6 py-16 text-center"
    >
      <p class="text-[15px] text-body">
        {{ keyword ? `没有找到「${keyword}」相关机构` : '暂无符合条件的机构' }}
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
  </main>
</template>
