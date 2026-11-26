<script setup>
import { SITE_PHONE, SITE_PHONE_LABEL, SITE_PHONE_TEL } from '~/utils/siteContact'

const route = useRoute()
const mobileOpen = ref(false)

const navLinks = [
  { label: '合作机构', to: '/schools' },
  { label: '资讯', to: '/news' },
  { label: '机构入驻', to: '/partner' },
  { label: '联系我们', to: '/#footer' }
]

const categories = [
  {
    title: '学历提升',
    items: ['成人高考', '自考', '专升本']
  },
  {
    title: '职业资格',
    items: ['电工证', '教师资格', '初级会计']
  },
  {
    title: '技能培训',
    items: ['IT', '设计', '电商']
  },
  {
    title: 'K12辅导',
    items: ['小学', '初中', '高中']
  },
  {
    title: '语言培训',
    items: ['英语', '雅思', '日语']
  },
  {
    title: '兴趣特长',
    items: ['美术', '音乐', '体育']
  },
  {
    title: '留学服务',
    items: ['英美', '澳新', '亚洲']
  },
  {
    title: '考研培训',
    items: ['公共课', '专业课']
  }
]

const hotSearches = ['成人高考', '电工证', '教师资格']

const searchQuery = ref(typeof route.query.q === 'string' ? route.query.q : '')

function isActive(to) {
  if (to === '/#footer') return false
  return route.path === to || route.path.startsWith(`${to}/`)
}

function onSearch() {
  const q = searchQuery.value.trim()
  if (!q) return
  navigateTo({ path: '/search', query: { q } })
  mobileOpen.value = false
}

watch(() => route.query.q, (q) => {
  searchQuery.value = typeof q === 'string' ? q : ''
})

watch(() => route.fullPath, () => {
  mobileOpen.value = false
})
</script>

<template>
  <header class="sticky top-0 z-40 border-b border-line bg-white">
    <div class="container-page flex h-[72px] items-center gap-5 lg:gap-6">
      <NuxtLink
        to="/"
        class="flex shrink-0 items-center"
        aria-label="优进好课首页"
      >
        <AppLogo
          mark="full"
          :height="52"
        />
      </NuxtLink>

      <nav
        class="hidden items-center gap-5 xl:flex"
        aria-label="主导航"
      >
        <div class="group relative">
          <NuxtLink
            to="/courses"
            class="flex items-center gap-1 py-1 text-[15px] font-medium text-brand-500"
          >
            课程分类
            <UIcon
              name="i-lucide-chevron-down"
              class="size-3.5 transition group-hover:rotate-180"
            />
          </NuxtLink>

          <div
            class="invisible absolute left-0 top-full z-50 w-[560px] pt-3 opacity-0 transition-all duration-200 group-hover:visible group-hover:opacity-100"
          >
            <div class="rounded-card border border-line bg-white p-5 shadow-[0_8px_32px_rgba(15,23,42,0.08)]">
              <div class="grid grid-cols-3 gap-x-6 gap-y-4">
                <div
                  v-for="cat in categories"
                  :key="cat.title"
                >
                  <p class="text-[13px] font-semibold text-ink">
                    {{ cat.title }}
                  </p>
                  <div class="mt-2 flex flex-wrap gap-1.5">
                    <NuxtLink
                      v-for="item in cat.items"
                      :key="item"
                      :to="{ path: '/courses', query: { tag: item } }"
                      class="chip"
                    >
                      {{ item }}
                    </NuxtLink>
                  </div>
                </div>

                <div class="rounded-btn bg-page p-3">
                  <p class="text-[13px] font-semibold text-brand-500">
                    热门搜索
                  </p>
                  <div class="mt-2 flex flex-wrap gap-1.5">
                    <NuxtLink
                      v-for="item in hotSearches"
                      :key="item"
                      :to="{ path: '/search', query: { q: item } }"
                      class="chip"
                    >
                      {{ item }}
                    </NuxtLink>
                  </div>
                </div>
              </div>
            </div>
          </div>
        </div>

        <NuxtLink
          v-for="link in navLinks"
          :key="link.to"
          :to="link.to"
          class="py-1 text-[15px] transition"
          :class="isActive(link.to) ? 'font-medium text-brand-500' : 'text-body hover:text-brand-500'"
        >
          {{ link.label }}
        </NuxtLink>
      </nav>

      <div class="ml-auto flex items-center gap-3 lg:gap-4">
        <form
          class="relative hidden h-10 w-[200px] items-center gap-2 rounded-btn bg-soft px-3 text-muted transition focus-within:bg-white focus-within:ring-1 focus-within:ring-brand-500/30 md:flex lg:w-[220px]"
          @submit.prevent="onSearch"
        >
          <UIcon
            name="i-lucide-search"
            class="size-[18px] shrink-0"
          />
          <input
            v-model="searchQuery"
            type="search"
            maxlength="50"
            required
            aria-label="搜索课程、机构或证书"
            placeholder="搜索课程 / 机构 / 证书"
            class="h-full w-full bg-transparent text-[14px] text-ink outline-none"
          >
        </form>

        <a
          :href="SITE_PHONE_TEL"
          class="hidden items-center gap-2.5 rounded-btn px-1 py-1 transition hover:bg-soft sm:flex"
          :aria-label="`${SITE_PHONE_LABEL} ${SITE_PHONE}`"
        >
          <span class="flex size-10 shrink-0 items-center justify-center rounded-full bg-gold-500/12 text-gold-500">
            <UIcon
              name="i-lucide-phone"
              class="size-[18px]"
            />
          </span>
          <span class="min-w-0 leading-tight">
            <span class="block text-[12px] text-muted">{{ SITE_PHONE_LABEL }}</span>
            <span class="mt-0.5 block text-[17px] font-semibold tracking-wide text-brand-500">
              {{ SITE_PHONE }}
            </span>
          </span>
        </a>

        <button
          type="button"
          class="flex size-10 items-center justify-center rounded-btn text-body transition hover:bg-soft hover:text-brand-500 xl:hidden"
          :aria-expanded="mobileOpen"
          aria-controls="mobile-nav"
          aria-label="打开菜单"
          @click="mobileOpen = !mobileOpen"
        >
          <UIcon
            :name="mobileOpen ? 'i-lucide-x' : 'i-lucide-menu'"
            class="size-5"
          />
        </button>
      </div>
    </div>

    <div
      v-show="mobileOpen"
      id="mobile-nav"
      class="border-t border-line bg-white xl:hidden"
    >
      <div class="container-page flex flex-col gap-1 py-3">
        <form
          class="mb-2 flex h-10 items-center gap-2 rounded-btn bg-soft px-3 text-muted md:hidden"
          @submit.prevent="onSearch"
        >
          <UIcon
            name="i-lucide-search"
            class="size-[18px] shrink-0"
          />
          <input
            v-model="searchQuery"
            type="search"
            maxlength="50"
            required
            aria-label="搜索课程、机构或证书"
            placeholder="搜索课程 / 机构 / 证书"
            class="h-full w-full bg-transparent text-[14px] text-ink outline-none"
          >
        </form>

        <a
          :href="SITE_PHONE_TEL"
          class="mb-1 flex items-center gap-3 rounded-btn bg-page px-3 py-2.5 sm:hidden"
        >
          <span class="flex size-9 shrink-0 items-center justify-center rounded-full bg-gold-500/12 text-gold-500">
            <UIcon
              name="i-lucide-phone"
              class="size-4"
            />
          </span>
          <span>
            <span class="block text-[12px] text-muted">{{ SITE_PHONE_LABEL }}</span>
            <span class="text-[15px] font-semibold text-brand-500">{{ SITE_PHONE }}</span>
          </span>
        </a>

        <NuxtLink
          to="/courses"
          class="rounded-btn px-3 py-2.5 text-[15px] font-medium text-brand-500"
        >
          课程分类
        </NuxtLink>
        <NuxtLink
          v-for="link in navLinks"
          :key="`m-${link.to}`"
          :to="link.to"
          class="rounded-btn px-3 py-2.5 text-[15px] text-body transition hover:bg-soft hover:text-brand-500"
        >
          {{ link.label }}
        </NuxtLink>
      </div>
    </div>
  </header>
</template>
