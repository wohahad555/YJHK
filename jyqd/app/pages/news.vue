<script setup>
import { PAGE_KEYWORDS } from '~/utils/seo'

const route = useRoute()
const router = useRouter()
const { fetchArticles, fetchOptions } = useSiteApi()

useSeoMeta({
  title: '资讯中心 - 优进好课',
  description: '优进好课资讯中心，提供报考指南、政策解读、平台动态与行业新闻，帮助学员了解报名流程与政策要点。',
  keywords: PAGE_KEYWORDS.news,
  ogTitle: '资讯中心 - 优进好课',
  ogDescription: '报考指南、政策解读与平台动态，帮助学员了解报名流程与政策要点。'
})

const PAGE_SIZE = 6

const { data: options } = await useAsyncData('news-page-options', () => fetchOptions(), {
  default: () => ({ articleCategories: [] })
})

const newsCategories = computed(() => ['全部', ...(options.value?.articleCategories || [])])

const { data: articleRes } = await useAsyncData(
  'news-page-list',
  () => fetchArticles({ page: 1, pageSize: 50 }),
  { default: () => ({ list: [], total: 0 }) }
)

const news = computed(() => articleRes.value?.list || [])

const category = ref('全部')
const page = ref(1)

function syncFromQuery() {
  const qCategory = route.query.category
  const qPage = Number(route.query.page) || 1
  if (typeof qCategory === 'string' && newsCategories.value.includes(qCategory)) {
    category.value = qCategory
  } else {
    category.value = '全部'
  }
  page.value = Math.max(1, qPage)
}

syncFromQuery()

watch(() => route.query, () => {
  syncFromQuery()
})
watch(newsCategories, syncFromQuery)

function pushQuery() {
  const query = { ...route.query }
  if (category.value === '全部') delete query.category
  else query.category = category.value
  if (page.value <= 1) delete query.page
  else query.page = String(page.value)
  router.replace({ query })
}

const filteredNews = computed(() => {
  if (category.value === '全部') return news.value
  return news.value.filter(n => n.category === category.value)
})

const totalPages = computed(() => Math.max(1, Math.ceil(filteredNews.value.length / PAGE_SIZE)))

const pagedNews = computed(() => {
  const start = (page.value - 1) * PAGE_SIZE
  return filteredNews.value.slice(start, start + PAGE_SIZE)
})

const featured = computed(() => pagedNews.value[0] || null)
const listNews = computed(() => pagedNews.value.slice(1))
const hotArticles = computed(() =>
  [...news.value].sort((a, b) => (b.views || 0) - (a.views || 0)).slice(0, 5)
)

watch(filteredNews, () => {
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

function setPage(val) {
  page.value = val
  pushQuery()
  if (import.meta.client) {
    window.scrollTo({ top: 0, behavior: 'smooth' })
  }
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
      <span class="text-body">资讯中心</span>
    </nav>

    <div class="mt-4">
      <h1 class="h1 text-ink">
        资讯中心
      </h1>
      <p class="mt-2 text-[14px] text-body">
        报考指南、政策解读与平台动态，共 {{ filteredNews.length }} 篇
      </p>
    </div>

    <div class="mt-5 flex gap-5">
      <div class="min-w-0 flex-1">
        <div class="flex flex-wrap items-center gap-1 lg:hidden">
          <button
            v-for="tab in newsCategories"
            :key="tab"
            type="button"
            class="tab"
            :class="{ 'is-active': category === tab }"
            @click="setCategory(tab)"
          >
            {{ tab }}
          </button>
        </div>

        <template v-if="pagedNews.length">
          <NewsCard
            v-if="featured"
            :article="featured"
            variant="featured"
            class="mt-4 lg:mt-0"
          />

          <div
            v-if="listNews.length"
            class="mt-4 flex flex-col gap-4"
          >
            <NewsCard
              v-for="item in listNews"
              :key="item.id"
              :article="item"
            />
          </div>
        </template>

        <div
          v-else
          class="card mt-4 px-6 py-16 text-center"
        >
          <p class="text-[15px] text-body">
            暂无该分类资讯
          </p>
          <button
            type="button"
            class="btn-secondary mt-4"
            @click="setCategory('全部')"
          >
            查看全部
          </button>
        </div>

        <div
          v-if="totalPages > 1"
          class="mt-6 flex items-center justify-center gap-2"
        >
          <button
            type="button"
            class="btn-secondary h-9 px-3"
            :disabled="page <= 1"
            @click="setPage(page - 1)"
          >
            上一页
          </button>
          <span class="t-aux px-2">
            {{ page }} / {{ totalPages }}
          </span>
          <button
            type="button"
            class="btn-secondary h-9 px-3"
            :disabled="page >= totalPages"
            @click="setPage(page + 1)"
          >
            下一页
          </button>
        </div>
      </div>

      <aside class="hidden w-[280px] shrink-0 lg:block">
        <div class="sticky top-20">
          <NewsAside
            :categories="newsCategories"
            :category="category"
            :hot-articles="hotArticles"
            @update:category="setCategory"
          />
        </div>
      </aside>
    </div>
  </main>
</template>
