<script setup>
const { fetchArticles, fetchOptions } = useSiteApi()

const newsTab = ref('全部')

const { data: options } = await useAsyncData('home-news-options', () => fetchOptions(), {
  default: () => ({ articleCategories: [] })
})

const { data: articleRes } = await useAsyncData('home-news', () =>
  fetchArticles({ page: 1, pageSize: 12 }), {
  default: () => ({ list: [] })
})

const newsCategories = computed(() => ['全部', ...(options.value?.articleCategories || [])])

const filteredNews = computed(() => {
  const list = newsTab.value === '全部'
    ? (articleRes.value?.list || [])
    : (articleRes.value?.list || []).filter(n => n.category === newsTab.value)
  return list.slice(0, 4)
})

const newsLeft = computed(() => filteredNews.value.filter((_, i) => i % 2 === 0))
const newsRight = computed(() => filteredNews.value.filter((_, i) => i % 2 === 1))
</script>

<template>
  <section
    id="guides"
    class="section-gap"
  >
    <div class="flex flex-col gap-3 sm:flex-row sm:items-end sm:justify-between">
      <div>
        <h2 class="h2">
          资讯中心
        </h2>
        <p class="mt-1.5 text-[14px] text-body">
          报考指南、政策解读与平台动态，由招生顾问与运营团队持续更新
        </p>
      </div>
      <div class="flex flex-wrap items-center gap-1">
        <button
          v-for="tab in newsCategories"
          :key="tab"
          type="button"
          class="tab"
          :class="{ 'is-active': newsTab === tab }"
          @click="newsTab = tab"
        >
          {{ tab }}
        </button>
      </div>
    </div>

    <div class="mt-4 grid grid-cols-1 gap-5 lg:grid-cols-2">
      <div class="card p-5">
        <article
          v-for="(item, index) in newsLeft"
          :key="item.id"
          class="flex gap-4"
          :class="index > 0 ? 'mt-5 border-t border-line pt-5' : ''"
        >
          <NuxtLink
            :to="`/article/${item.id}`"
            class="relative h-[88px] w-[112px] shrink-0 overflow-hidden rounded-btn"
            :style="{ background: item.gradient }"
          >
            <img
              v-if="item.cover"
              :src="item.cover"
              :alt="item.title"
              class="absolute inset-0 h-full w-full object-cover"
            >
            <span class="sr-only">{{ item.title }}</span>
          </NuxtLink>
          <div class="min-w-0">
            <div class="flex items-center gap-2">
              <span
                class="rounded-[6px] px-1.5 py-0.5 text-[11px]"
                :class="item.category === '平台动态' ? 'bg-gold-50 text-gold-500' : 'bg-brand-50 text-brand-500'"
              >
                {{ item.category }}
              </span>
              <span class="t-aux">阅读 {{ item.views }}</span>
            </div>
            <h3 class="clamp-2 mt-1.5 text-[15px] font-medium leading-[1.5] text-ink transition hover:text-brand-500">
              <NuxtLink :to="`/article/${item.id}`">
                {{ item.title }}
              </NuxtLink>
            </h3>
            <p class="clamp-1 mt-1 text-[13px] text-body">
              {{ item.summary }}
            </p>
            <p class="t-aux mt-1.5 flex items-center gap-1.5">
              <UIcon
                name="i-lucide-calendar"
                class="size-[13px]"
              />
              {{ item.date }}
            </p>
          </div>
        </article>
        <p
          v-if="!newsLeft.length"
          class="text-center text-[14px] text-muted"
        >
          暂无资讯
        </p>
      </div>

      <div class="card p-5">
        <article
          v-for="(item, index) in newsRight"
          :key="item.id"
          class="flex gap-4"
          :class="index > 0 ? 'mt-5 border-t border-line pt-5' : ''"
        >
          <NuxtLink
            :to="`/article/${item.id}`"
            class="relative h-[88px] w-[112px] shrink-0 overflow-hidden rounded-btn"
            :style="{ background: item.gradient }"
          >
            <img
              v-if="item.cover"
              :src="item.cover"
              :alt="item.title"
              class="absolute inset-0 h-full w-full object-cover"
            >
            <span class="sr-only">{{ item.title }}</span>
          </NuxtLink>
          <div class="min-w-0">
            <div class="flex items-center gap-2">
              <span
                class="rounded-[6px] px-1.5 py-0.5 text-[11px]"
                :class="item.category === '平台动态' ? 'bg-gold-50 text-gold-500' : 'bg-brand-50 text-brand-500'"
              >
                {{ item.category }}
              </span>
              <span class="t-aux">阅读 {{ item.views }}</span>
            </div>
            <h3 class="clamp-2 mt-1.5 text-[15px] font-medium leading-[1.5] text-ink transition hover:text-brand-500">
              <NuxtLink :to="`/article/${item.id}`">
                {{ item.title }}
              </NuxtLink>
            </h3>
            <p class="clamp-1 mt-1 text-[13px] text-body">
              {{ item.summary }}
            </p>
            <p class="t-aux mt-1.5 flex items-center gap-1.5">
              <UIcon
                name="i-lucide-calendar"
                class="size-[13px]"
              />
              {{ item.date }}
            </p>
          </div>
        </article>
      </div>
    </div>

    <div class="mt-4 flex justify-center">
      <NuxtLink
        to="/news"
        class="flex items-center gap-1 text-[14px] font-medium text-brand-500 transition-all hover:gap-2"
      >
        查看更多资讯
        <UIcon
          name="i-lucide-arrow-right"
          class="size-4"
        />
      </NuxtLink>
    </div>
  </section>
</template>
