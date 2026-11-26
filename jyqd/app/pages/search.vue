<script setup>
import { joinKeywords, PAGE_KEYWORDS } from '~/utils/seo'

const route = useRoute()
const { fetchSearch } = useSiteApi()

const keyword = computed(() => {
  const q = route.query.q
  return typeof q === 'string' ? q.trim() : ''
})

useSeoMeta({
  title: computed(() => keyword.value ? `搜索「${keyword.value}」 - 优进好课` : '搜索 - 优进好课'),
  description: '搜索优进好课课程、合作机构与证书相关培训。',
  keywords: computed(() => joinKeywords(PAGE_KEYWORDS.search, keyword.value))
})

const { data: result } = await useAsyncData(
  () => `site-search-${keyword.value}`,
  () => fetchSearch(keyword.value),
  {
    watch: [keyword],
    default: () => ({
      q: '',
      courses: { list: [], total: 0 },
      schools: { list: [], total: 0 }
    })
  }
)

const courses = computed(() => result.value?.courses?.list || [])
const schools = computed(() => result.value?.schools?.list || [])
const courseTotal = computed(() => result.value?.courses?.total || 0)
const schoolTotal = computed(() => result.value?.schools?.total || 0)
const hasResults = computed(() => courses.value.length > 0 || schools.value.length > 0)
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
      <span class="text-body">搜索结果</span>
    </nav>

    <div class="mt-4">
      <h1 class="h1 text-ink">
        <template v-if="keyword">
          搜索「{{ keyword }}」
        </template>
        <template v-else>
          搜索课程 / 机构 / 证书
        </template>
      </h1>
      <p
        v-if="keyword"
        class="mt-2 text-[14px] text-body"
      >
        共 {{ courseTotal }} 门课程、{{ schoolTotal }} 家机构
      </p>
      <p
        v-else
        class="mt-2 text-[14px] text-body"
      >
        请输入关键词后回车，可同时匹配课程名称、机构与证书相关标签。
      </p>
    </div>

    <template v-if="keyword && hasResults">
      <section class="mt-8">
        <div class="flex items-center justify-between gap-3">
          <h2 class="text-[18px] font-semibold text-ink">
            课程
            <span class="ml-1 text-[14px] font-normal text-muted">{{ courseTotal }}</span>
          </h2>
          <NuxtLink
            v-if="courseTotal > courses.length"
            :to="{ path: '/courses', query: { q: keyword } }"
            class="flex items-center gap-1 text-[13px] font-medium text-brand-500"
          >
            查看全部课程
            <UIcon
              name="i-lucide-arrow-right"
              class="size-3.5"
            />
          </NuxtLink>
        </div>

        <div
          v-if="courses.length"
          class="mt-4 grid grid-cols-1 gap-4 sm:grid-cols-2 xl:grid-cols-3"
        >
          <CourseCard
            v-for="course in courses"
            :key="course.id"
            :course="course"
            variant="compact"
          />
        </div>
        <div
          v-else
          class="card mt-4 px-6 py-10 text-center text-[14px] text-body"
        >
          未找到相关课程
        </div>
      </section>

      <section class="mt-10">
        <div class="flex items-center justify-between gap-3">
          <h2 class="text-[18px] font-semibold text-ink">
            机构
            <span class="ml-1 text-[14px] font-normal text-muted">{{ schoolTotal }}</span>
          </h2>
          <NuxtLink
            v-if="schoolTotal > schools.length"
            :to="{ path: '/schools', query: { q: keyword } }"
            class="flex items-center gap-1 text-[13px] font-medium text-brand-500"
          >
            查看全部机构
            <UIcon
              name="i-lucide-arrow-right"
              class="size-3.5"
            />
          </NuxtLink>
        </div>

        <div
          v-if="schools.length"
          class="mt-4 flex flex-col gap-4"
        >
          <SchoolCard
            v-for="school in schools"
            :key="school.id"
            :school="school"
            variant="row"
          />
        </div>
        <div
          v-else
          class="card mt-4 px-6 py-10 text-center text-[14px] text-body"
        >
          未找到相关机构
        </div>
      </section>
    </template>

    <div
      v-else-if="keyword"
      class="card mt-8 px-6 py-16 text-center"
    >
      <p class="text-[16px] font-medium text-ink">
        没有找到「{{ keyword }}」相关结果
      </p>
      <p class="mt-2 text-[14px] text-body">
        可以换个关键词，或浏览全部课程与合作机构
      </p>
      <div class="mt-5 flex flex-wrap items-center justify-center gap-3">
        <NuxtLink
          to="/courses"
          class="btn-secondary"
        >
          浏览课程
        </NuxtLink>
        <NuxtLink
          to="/schools"
          class="btn-secondary"
        >
          浏览机构
        </NuxtLink>
      </div>
    </div>
  </main>
</template>
