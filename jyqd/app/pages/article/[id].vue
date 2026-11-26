<script setup>
/* eslint-disable vue/no-v-html */
import { buildDetailKeywords, normalizeSeoText } from '~/utils/seo'

const route = useRoute()
const { openConsult } = useConsult()
const { fetchArticle, fetchArticles } = useSiteApi()

const id = computed(() => route.params.id)

const { data: article } = await useAsyncData(
  () => `article-${id.value}`,
  () => fetchArticle(id.value),
  { watch: [id] }
)

const { data: listRes } = await useAsyncData(
  () => `article-related-${id.value}`,
  () => fetchArticles({
    page: 1,
    pageSize: 12,
    category: article.value?.category || undefined
  }),
  { watch: [article] }
)

const related = computed(() =>
  (listRes.value?.list || []).filter(a => a.id !== article.value?.id).slice(0, 3)
)

const hotArticles = computed(() =>
  [...(listRes.value?.list || [])]
    .filter(a => a.id !== article.value?.id)
    .sort((a, b) => (b.views || 0) - (a.views || 0))
    .slice(0, 4)
)

const fallbackTitle = computed(() => {
  const title = normalizeSeoText(article.value?.title, 200)
  return title ? `${title} - 优进好课` : '文章详情 - 优进好课'
})
const fallbackDescription = computed(() =>
  normalizeSeoText(article.value?.summary, 160)
    || normalizeSeoText(article.value?.content, 160)
    || '资讯详情'
)
const seoTitle = computed(() =>
  normalizeSeoText(article.value?.seoTitle, 60) || fallbackTitle.value
)
const seoDescription = computed(() =>
  normalizeSeoText(article.value?.seoDescription, 160) || fallbackDescription.value
)
const seoKeywords = computed(() =>
  normalizeSeoText(article.value?.seoKeywords, 500) || buildDetailKeywords({
    title: article.value?.title,
    category: article.value?.category,
    extras: ['教育资讯', '报考指南', '政策解读']
  })
)

useSeoMeta({
  title: () => seoTitle.value,
  description: () => seoDescription.value,
  keywords: () => seoKeywords.value,
  ogTitle: () => seoTitle.value,
  ogDescription: () => seoDescription.value,
  ogType: 'article'
})
</script>

<template>
  <main class="container-page pt-5 pb-14">
    <template v-if="article">
      <nav
        class="flex flex-wrap items-center gap-1.5 text-[13px] text-muted"
        aria-label="面包屑"
      >
        <NuxtLink
          to="/"
          class="transition hover:text-brand-500"
        >首页</NuxtLink>
        <UIcon
          name="i-lucide-chevron-right"
          class="size-3"
        />
        <NuxtLink
          to="/news"
          class="transition hover:text-brand-500"
        >资讯中心</NuxtLink>
        <UIcon
          name="i-lucide-chevron-right"
          class="size-3"
        />
        <span class="line-clamp-1 text-body">{{ article.title }}</span>
      </nav>

      <div class="mt-4 flex gap-5">
        <div class="min-w-0 flex-1">
          <article class="card overflow-hidden">
            <div
              class="relative aspect-[21/9] min-h-[160px] overflow-hidden"
              :style="{ background: article.gradient }"
            >
              <img
                v-if="article.cover"
                :src="article.cover"
                :alt="article.title"
                class="absolute inset-0 h-full w-full object-cover"
              >
              <div
                class="absolute inset-0"
                style="background: linear-gradient(180deg, rgba(15,23,42,0.1) 0%, rgba(15,23,42,0.45) 100%)"
              />
            </div>

            <div class="p-5 sm:p-8">
              <div class="flex flex-wrap items-center gap-2">
                <span
                  class="rounded-[6px] px-2 py-0.5 text-[12px]"
                  :class="article.category === '平台动态' ? 'bg-[#FBF6EC] text-gold-500' : 'bg-brand-50 text-brand-500'"
                >
                  {{ article.category }}
                </span>
                <span class="t-aux">{{ article.date }}</span>
                <span class="t-aux">阅读 {{ article.views }}</span>
              </div>

              <h1 class="mt-4 text-[24px] font-semibold leading-[1.35] tracking-[-0.2px] text-ink sm:text-[28px]">
                {{ article.title }}
              </h1>

              <p class="t-aux mt-3 flex flex-wrap items-center gap-3">
                <span>{{ article.author }}</span>
              </p>

              <p
                v-if="article.summary"
                class="mt-6 border-l-[3px] border-brand-500 bg-page px-4 py-3 text-[15px] leading-[1.8] text-body"
              >
                {{ article.summary }}
              </p>

              <!-- eslint-disable-next-line vue/no-v-html -->
              <div
                v-if="article.content"
                class="prose mt-8 max-w-none text-[15px] leading-[1.85] text-body"
                v-html="article.content"
              />

              <div class="mt-10 rounded-btn border border-line bg-page p-5 sm:flex sm:items-center sm:justify-between sm:gap-4">
                <div>
                  <p class="text-[15px] font-medium text-ink">
                    还有报名问题？
                  </p>
                  <p class="mt-1 text-[13px] text-body">
                    免费咨询，不收取服务费
                  </p>
                </div>
                <button
                  type="button"
                  class="btn-gold mt-4 w-full sm:mt-0 sm:w-auto"
                  @click="openConsult(article.title)"
                >
                  免费咨询
                </button>
              </div>
            </div>
          </article>

          <section
            v-if="related.length"
            class="mt-5"
          >
            <h2 class="h2">
              相关推荐
            </h2>
            <div class="mt-4 flex flex-col gap-4">
              <NewsCard
                v-for="item in related"
                :key="item.id"
                :article="item"
              />
            </div>
          </section>
        </div>

        <aside class="hidden w-[280px] shrink-0 lg:block">
          <div class="sticky top-20 flex flex-col gap-4">
            <div class="card p-5">
              <p class="text-[14px] font-medium text-ink">
                需要一对一解答？
              </p>
              <p class="mt-1.5 text-[13px] leading-[1.6] text-body">
                顾问可协助核对报名条件、材料清单与学习路径。
              </p>
              <button
                type="button"
                class="btn-gold mt-4 w-full"
                @click="openConsult(article.title)"
              >
                免费咨询
              </button>
            </div>
            <div
              v-if="hotArticles.length"
              class="card p-5"
            >
              <p class="text-[14px] font-medium text-ink">
                热门资讯
              </p>
              <ul class="mt-3 flex flex-col gap-3">
                <li
                  v-for="item in hotArticles"
                  :key="item.id"
                >
                  <NuxtLink
                    :to="`/article/${item.id}`"
                    class="text-[13px] leading-[1.5] text-body transition hover:text-brand-500"
                  >
                    {{ item.title }}
                  </NuxtLink>
                </li>
              </ul>
            </div>
          </div>
        </aside>
      </div>
    </template>

    <template v-else>
      <h1 class="h1 text-ink">
        未找到文章
      </h1>
      <p class="mt-3 text-body">
        该文章可能已下架或不存在。
      </p>
      <NuxtLink
        to="/news"
        class="btn-primary mt-6"
      >返回资讯中心</NuxtLink>
    </template>
  </main>
</template>
