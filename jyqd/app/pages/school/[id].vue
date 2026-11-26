<script setup>
/* eslint-disable vue/no-v-html */
import { buildDetailKeywords, normalizeSeoText } from '~/utils/seo'

const route = useRoute()
const { openConsult } = useConsult()
const { fetchSchool, fetchCourses } = useSiteApi()

const id = computed(() => route.params.id)

const { data: school } = await useAsyncData(
  () => `school-${id.value}`,
  () => fetchSchool(id.value),
  { watch: [id] }
)

const { data: courseRes } = await useAsyncData(
  () => `school-courses-${id.value}`,
  () => fetchCourses({ schoolId: id.value, page: 1, pageSize: 50 }),
  { watch: [id] }
)

const schoolCourses = computed(() => courseRes.value?.list || [])

const fallbackTitle = computed(() => {
  if (!school.value) return '机构主页 - 优进好课'
  const name = normalizeSeoText(school.value.name, 100)
  const tags = normalizeSeoText(school.value.tags?.slice(0, 3).join(''), 60)
  return [name, tags, '优进好课'].filter(Boolean).join(' - ')
})
const fallbackDescription = computed(() =>
  normalizeSeoText(school.value?.intro, 160)
    || normalizeSeoText(school.value?.description, 160)
    || '机构主页'
)
const seoTitle = computed(() =>
  normalizeSeoText(school.value?.seoTitle, 60) || fallbackTitle.value
)
const seoDescription = computed(() =>
  normalizeSeoText(school.value?.seoDescription, 160) || fallbackDescription.value
)
const seoKeywords = computed(() =>
  normalizeSeoText(school.value?.seoKeywords, 500) || buildDetailKeywords({
    title: school.value?.name,
    category: school.value?.category,
    tags: school.value?.tags || [],
    extras: ['培训机构', '合作机构', '机构主页']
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
  <main class="container-page pt-5 pb-24 lg:pb-14">
    <template v-if="school">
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
          to="/schools"
          class="transition hover:text-brand-500"
        >合作机构</NuxtLink>
        <UIcon
          name="i-lucide-chevron-right"
          class="size-3"
        />
        <span class="text-body">{{ school.name }}</span>
      </nav>

      <section
        class="mt-4 overflow-hidden rounded-card p-6 text-white sm:p-8"
        style="background: linear-gradient(135deg, #1B3A5C 0%, #234B74 55%, #2E5D8C 100%)"
      >
        <div class="flex flex-col gap-5 lg:flex-row lg:items-center">
          <div class="flex min-w-0 flex-1 items-center gap-4 sm:gap-5">
            <span class="flex size-14 shrink-0 items-center justify-center rounded-card bg-white/15 text-[28px] font-medium sm:size-16">
              {{ school.logoText }}
            </span>
            <div class="min-w-0">
              <div class="flex flex-wrap items-center gap-3">
                <h1 class="text-[22px] font-semibold sm:text-[24px]">
                  {{ school.name }}
                </h1>
                <span
                  v-if="school.verified"
                  class="inline-flex items-center gap-1 rounded-[7px] border border-white/30 bg-white/10 px-2 py-0.5 text-[12px]"
                >
                  <UIcon
                    name="i-lucide-badge-check"
                    class="size-3"
                  />
                  已认证
                </span>
              </div>
              <p class="mt-2 text-[14px] text-white/70">
                主营：{{ school.tags.join(' · ') || '—' }}
              </p>
              <div class="mt-3 flex flex-wrap items-center gap-x-5 gap-y-1 text-[13px] text-white/60">
                <span>在招课程 {{ school.courses }} 门</span>
                <span class="hidden sm:inline">·</span>
                <span>成立 {{ school.years }} 年</span>
                <span class="hidden sm:inline">·</span>
                <span>累计服务学员 {{ school.studentsServed }}+</span>
              </div>
            </div>
          </div>
          <div class="shrink-0">
            <button
              type="button"
              class="btn-primary bg-white px-6 text-brand-500 hover:bg-[#F1F5F9]"
              @click="openConsult(`${school.name} · 机构咨询`)"
            >
              免费咨询
            </button>
          </div>
        </div>
      </section>

      <div class="mt-5 flex gap-5">
        <div class="min-w-0 flex-1">
          <section class="card p-5 sm:p-6">
            <h2 class="module-title">
              机构简介
            </h2>
            <!-- eslint-disable-next-line vue/no-v-html -->
            <div
              v-if="school.intro?.includes('<')"
              class="prose mt-3 max-w-none text-[14px] leading-[1.8] text-body"
              v-html="school.intro"
            />
            <p
              v-else
              class="mt-3 text-[14px] leading-[1.8] text-body"
            >
              {{ school.intro }}
            </p>
          </section>

          <section class="card mt-4 p-5 sm:p-6">
            <h2 class="module-title">
              机构资质
            </h2>
            <div class="mt-4 grid grid-cols-2 gap-3 sm:grid-cols-4">
              <div
                v-for="cert in school.certs"
                :key="cert"
                class="flex h-24 items-center justify-center rounded-btn border border-line bg-page text-[12px] text-muted"
              >
                {{ cert }}
              </div>
            </div>
          </section>

          <section class="mt-4">
            <h2 class="module-title">
              在招课程
            </h2>
            <div
              v-if="schoolCourses.length"
              class="mt-4 grid grid-cols-1 gap-4 md:grid-cols-2"
            >
              <CourseCard
                v-for="course in schoolCourses"
                :key="course.id"
                :course="course"
                variant="grid"
              />
            </div>
            <div
              v-else
              class="card mt-4 px-6 py-12 text-center text-[14px] text-muted"
            >
              暂无在招课程
            </div>
          </section>
        </div>

        <aside class="hidden w-[320px] shrink-0 lg:block">
          <div class="sticky top-20">
            <SchoolAside :school="school" />
          </div>
        </aside>
      </div>

      <div class="fixed inset-x-0 bottom-0 z-30 border-t border-line bg-white p-3 lg:hidden">
        <div class="container-page px-0">
          <button
            type="button"
            class="btn-primary w-full"
            style="height: 44px"
            @click="openConsult(`${school.name} · 机构咨询`)"
          >
            免费咨询
          </button>
        </div>
      </div>
    </template>

    <template v-else>
      <h1 class="h1 text-ink">
        未找到机构
      </h1>
      <p class="mt-3 text-body">
        该机构可能已下架或不存在。
      </p>
      <NuxtLink
        to="/schools"
        class="btn-primary mt-6"
      >浏览合作机构</NuxtLink>
    </template>
  </main>
</template>
