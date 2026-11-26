<script setup>
const { openConsult } = useConsult()
const { fetchBanners, fetchHotTopics } = useSiteApi()

const { data: banners } = await useAsyncData('home-banners', () => fetchBanners(), {
  default: () => []
})

const { data: topicsFromApi } = await useAsyncData('home-hot-topics', () => fetchHotTopics(), {
  default: () => []
})

const heroSlides = computed(() => {
  const list = (banners.value || []).filter(b => b?.image)
  if (list.length) return list
  return [
    {
      title: '优进好课 · 课程咨询平台',
      image: 'https://images.unsplash.com/photo-1523050854058-8df90110c9f1?auto=format&fit=crop&w=1200&q=80'
    }
  ]
})

const entryCards = [
  { icon: 'i-lucide-graduation-cap', title: '学历提升', desc: '成考 · 自考 · 专升本', to: '/courses?category=学历提升' },
  { icon: 'i-lucide-badge-check', title: '职业资格', desc: '电工 · 教师 · 会计', to: '/courses?category=职业资格' },
  { icon: 'i-lucide-book-open', title: 'K12辅导', desc: '小学 · 初中 · 高中', to: '/courses?category=K12辅导' },
  { icon: 'i-lucide-languages', title: '语言留学', desc: '英语 · 雅思 · 留学', to: '/courses?category=语言培训' }
]

const fallbackTopics = [
  { icon: 'i-lucide-flame', title: '成人高考报名季', desc: '咨询顾问一对一规划', tone: 'gold', to: '/courses' },
  { icon: 'i-lucide-calendar', title: '教师资格证', desc: '笔试面试全程答疑', tone: 'brand', to: '/courses' },
  { icon: 'i-lucide-shield-check', title: '电工证复审换证', desc: '就近安排考场', tone: 'brand', to: '/courses' },
  { icon: 'i-lucide-book-open', title: '秋季学历提升', desc: '国开 · 成考 · 自考', tone: 'gold', to: '/courses' }
]

const hotTopics = computed(() =>
  topicsFromApi.value?.length ? topicsFromApi.value : fallbackTopics
)

const topicToneClass = {
  gold: 'bg-[#B8956A]/15 text-gold-500',
  brand: 'bg-brand-500/10 text-brand-500'
}

const heroIndex = ref(0)
let heroTimer = null

function goHero(index) {
  const len = heroSlides.value.length || 1
  heroIndex.value = ((index % len) + len) % len
}

function nextHero() {
  goHero(heroIndex.value + 1)
}

function prevHero() {
  goHero(heroIndex.value - 1)
}

function stopHeroTimer() {
  if (heroTimer != null) {
    clearInterval(heroTimer)
    heroTimer = null
  }
}

function startHeroTimer() {
  stopHeroTimer()
  const len = heroSlides.value.length
  if (len <= 1) return
  heroTimer = setInterval(() => {
    heroIndex.value = (heroIndex.value + 1) % heroSlides.value.length
  }, 4000)
}

watch(
  () => heroSlides.value.length,
  (len) => {
    if (heroIndex.value >= len) heroIndex.value = 0
    startHeroTimer()
  }
)

onMounted(startHeroTimer)
onBeforeUnmount(stopHeroTimer)
</script>

<template>
  <section class="grid grid-cols-1 gap-5 lg:grid-cols-5">
    <div
      class="relative min-h-[320px] overflow-hidden rounded-card lg:col-span-3 lg:min-h-[400px]"
    >
      <div
        v-for="(slide, index) in heroSlides"
        :key="slide.id || `${slide.title}-${index}`"
        class="absolute inset-0 transition-opacity duration-700 ease-out"
        :class="index === heroIndex ? 'z-[1] opacity-100' : 'z-0 opacity-0'"
        :aria-hidden="index !== heroIndex"
      >
        <img
          :src="slide.image"
          :alt="slide.title"
          width="1200"
          height="675"
          :loading="index === 0 ? 'eager' : 'lazy'"
          class="absolute inset-0 h-full w-full object-cover"
        >
      </div>

      <button
        type="button"
        class="absolute bottom-6 left-6 z-10 inline-flex h-10 items-center justify-center rounded-btn bg-white px-6 text-[14px] font-medium text-brand-500 shadow-md transition hover:bg-[#F1F5F9]"
        @click="openConsult()"
      >
        立即咨询
      </button>

      <template v-if="heroSlides.length > 1">
        <button
          type="button"
          aria-label="上一张"
          class="absolute left-4 top-1/2 z-10 flex size-9 -translate-y-1/2 items-center justify-center rounded-full bg-white/80 text-brand-500 shadow transition hover:bg-white"
          @click="prevHero()"
        >
          <UIcon
            name="i-lucide-chevron-left"
            class="size-[18px]"
          />
        </button>
        <button
          type="button"
          aria-label="下一张"
          class="absolute right-4 top-1/2 z-10 flex size-9 -translate-y-1/2 items-center justify-center rounded-full bg-white/80 text-brand-500 shadow transition hover:bg-white"
          @click="nextHero()"
        >
          <UIcon
            name="i-lucide-chevron-right"
            class="size-[18px]"
          />
        </button>

        <div class="absolute bottom-4 right-4 z-10 flex items-center gap-1.5">
          <button
            v-for="(_, index) in heroSlides"
            :key="index"
            type="button"
            class="hero-dot"
            :class="{ 'is-active': index === heroIndex }"
            :aria-label="`切换到第 ${index + 1} 张`"
            @click="goHero(index)"
          />
        </div>
      </template>
    </div>

    <div class="flex flex-col gap-5 lg:col-span-2">
      <div class="grid grid-cols-2 gap-3">
        <NuxtLink
          v-for="item in entryCards"
          :key="item.title"
          :to="item.to"
          class="card card-lift flex flex-col items-start gap-1.5 p-4"
        >
          <UIcon
            :name="item.icon"
            class="size-5 text-brand-500"
          />
          <span class="text-[14px] font-medium text-ink">{{ item.title }}</span>
          <span class="text-[11px] text-muted">{{ item.desc }}</span>
        </NuxtLink>
      </div>

      <section class="card flex flex-1 flex-col p-5">
        <div class="flex items-center justify-between">
          <h2 class="text-[15px] font-semibold text-ink">
            热门
          </h2>
          <NuxtLink
            to="/courses"
            class="flex items-center gap-1 text-[13px] font-medium text-brand-500 transition-all hover:gap-1.5"
          >
            全部主题
            <UIcon
              name="i-lucide-arrow-right"
              class="size-3.5"
            />
          </NuxtLink>
        </div>
        <div class="mt-3 grid flex-1 grid-cols-1 gap-3 sm:grid-cols-2">
          <NuxtLink
            v-for="topic in hotTopics"
            :key="topic.id || topic.title"
            :to="topic.to || '/courses'"
            class="group flex items-start gap-2.5 rounded-btn border border-line p-3 transition hover:border-brand-500/30 hover:bg-page"
          >
            <span
              class="mt-0.5 flex size-7 shrink-0 items-center justify-center rounded-full"
              :class="topicToneClass[topic.tone]"
            >
              <UIcon
                :name="topic.icon"
                class="size-3.5"
              />
            </span>
            <div class="min-w-0">
              <p class="text-[13px] font-medium text-ink group-hover:text-brand-500">
                {{ topic.title }}
              </p>
              <p class="mt-0.5 text-[11px] text-muted">
                {{ topic.desc }}
              </p>
            </div>
          </NuxtLink>
        </div>
      </section>
    </div>
  </section>
</template>


