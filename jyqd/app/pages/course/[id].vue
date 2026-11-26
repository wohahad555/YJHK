<script setup>
/* eslint-disable vue/no-v-html */
import { buildDetailKeywords, normalizeSeoText } from '~/utils/seo'

const route = useRoute()
const { openConsult } = useConsult()
const { fetchCourse, fetchCourses } = useSiteApi()

const id = computed(() => route.params.id)

const { data: course } = await useAsyncData(
  () => `course-${id.value}`,
  () => fetchCourse(id.value),
  { watch: [id] }
)

const { data: relatedRes } = await useAsyncData(
  () => `course-related-${id.value}`,
  async () => {
    if (!course.value?.category) return { list: [] }
    return fetchCourses({
      category: course.value.category,
      page: 1,
      pageSize: 4
    })
  },
  { watch: [course] }
)

const related = computed(() =>
  (relatedRes.value?.list || []).filter(c => c.id !== course.value?.id).slice(0, 3)
)

const school = computed(() => course.value
  ? {
      id: course.value.schoolId,
      name: course.value.schoolName,
      courses: null,
      verified: true,
      gradient: course.value.gradient
    }
  : null)

const fallbackTitle = computed(() => {
  const title = normalizeSeoText(course.value?.title, 200)
  return title ? `${title} - 优进好课` : '课程详情 - 优进好课'
})
const fallbackDescription = computed(() => {
  const description = normalizeSeoText(course.value?.summary, 160)
    || normalizeSeoText(course.value?.description, 160)
  if (description) return description
  if (!course.value) return '课程详情页'

  const title = normalizeSeoText(course.value.title, 200)
  const category = normalizeSeoText(course.value.category, 50) || '培训课程'
  return normalizeSeoText(
    title
      ? `${title}，${category}，优进好课提供课程介绍与免费报名咨询。`
      : '优进好课提供课程介绍与免费报名咨询。',
    160
  )
})
const seoTitle = computed(() =>
  normalizeSeoText(course.value?.seoTitle, 60) || fallbackTitle.value
)
const seoDescription = computed(() =>
  normalizeSeoText(course.value?.seoDescription, 160) || fallbackDescription.value
)
const seoKeywords = computed(() =>
  normalizeSeoText(course.value?.seoKeywords, 500) || buildDetailKeywords({
    title: course.value?.title,
    category: course.value?.category,
    tags: [course.value?.mode, course.value?.schoolName].filter(Boolean),
    extras: ['培训课程', '课程报名', '课程详情']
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
    <template v-if="course">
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
          to="/courses"
          class="transition hover:text-brand-500"
        >课程列表</NuxtLink>
        <UIcon
          name="i-lucide-chevron-right"
          class="size-3"
        />
        <span class="text-body">{{ course.title }}</span>
      </nav>

      <div class="mt-4 flex gap-5">
        <div class="min-w-0 flex-1">
          <section class="card overflow-hidden">
            <div class="relative aspect-video overflow-hidden bg-brand-700">
              <img
                v-if="course.cover"
                :src="course.cover"
                :alt="course.title"
                width="960"
                height="540"
                loading="lazy"
                class="absolute inset-0 h-full w-full object-cover"
              >
              <div
                v-else
                class="absolute inset-0"
                :style="{ background: course.gradient }"
              />
              <div
                class="absolute inset-0"
                style="background: linear-gradient(180deg, rgba(15,23,42,0.1) 0%, rgba(15,23,42,0.45) 100%)"
              />
              <span class="absolute left-5 top-5 rounded-full bg-white/15 px-3 py-1 text-[13px] text-white backdrop-blur-sm">
                {{ course.deadlineText }}
              </span>
            </div>

            <div class="p-6">
              <div class="flex flex-wrap items-center gap-2">
                <span class="rounded-[7px] bg-brand-50 px-2 py-0.5 text-[12px] text-brand-500">{{ course.category }}</span>
                <span
                  v-if="course.schoolId"
                  class="rounded-[7px] bg-[#FBF6EC] px-2 py-0.5 text-[12px] text-gold-500"
                >已认证机构</span>
              </div>
              <h1 class="mt-3 text-[28px] font-semibold leading-[1.35] tracking-[-0.2px] text-ink">
                {{ course.title }}
              </h1>
              <p class="mt-3 text-[14px] leading-[1.7] text-body">
                {{ course.summary }}
              </p>
              <div class="mt-5 flex flex-wrap gap-2">
                <span class="rounded-[8px] bg-[#F1F5F9] px-3 py-1 text-[13px] text-body">{{ course.region }}</span>
                <span class="rounded-[8px] bg-[#F1F5F9] px-3 py-1 text-[13px] text-body">{{ course.mode }}</span>
                <span
                  v-for="item in course.features"
                  :key="item"
                  class="rounded-[8px] bg-[#F1F5F9] px-3 py-1 text-[13px] text-body"
                >{{ item }}</span>
              </div>
            </div>
          </section>

          <section
            v-if="course.schoolId"
            class="card mt-4 p-5"
          >
            <div class="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
              <div class="flex items-center gap-3">
                <span
                  class="flex size-12 items-center justify-center rounded-btn text-[18px] font-medium text-white"
                  :style="{ background: school?.gradient || 'linear-gradient(135deg,#1b3a5c,#2e5d8c)' }"
                >
                  {{ course.schoolLogo }}
                </span>
                <div>
                  <div class="flex flex-wrap items-center gap-2">
                    <NuxtLink
                      :to="`/school/${course.schoolId}`"
                      class="text-[16px] font-medium text-ink transition hover:text-brand-500"
                    >
                      {{ course.schoolName }}
                    </NuxtLink>
                  </div>
                </div>
              </div>
              <NuxtLink
                :to="`/school/${course.schoolId}`"
                class="text-[14px] font-medium text-brand-500 transition hover:underline"
              >
                查看机构主页 →
              </NuxtLink>
            </div>
          </section>

          <section
            v-if="course.audience?.length"
            class="card mt-4 p-6"
          >
            <h2 class="module-title">
              适合人群
            </h2>
            <ul class="mt-4 flex flex-col gap-2.5 text-[14px] leading-[1.7] text-body">
              <li
                v-for="item in course.audience"
                :key="item"
                class="flex items-start gap-2"
              >
                <UIcon
                  name="i-lucide-check"
                  class="mt-1 size-3.5 shrink-0 text-[#10B981]"
                />
                {{ item }}
              </li>
            </ul>
          </section>

          <section
            v-if="course.outline?.length"
            class="card mt-4 p-6"
          >
            <h2 class="module-title">
              课程大纲
            </h2>
            <div class="mt-4 flex flex-col gap-2">
              <details
                v-for="(item, index) in course.outline"
                :key="item.title"
                class="outline-panel rounded-btn border border-line p-4"
                :open="index === 0"
              >
                <summary class="flex items-center justify-between gap-4">
                  <span class="text-[15px] font-medium text-ink">{{ item.title }}</span>
                  <UIcon
                    name="i-lucide-plus"
                    class="outline-icon size-4 shrink-0 text-muted"
                  />
                </summary>
                <p class="mt-3 text-[13px] leading-[1.7] text-body">
                  {{ item.content }}
                </p>
              </details>
            </div>
          </section>

          <section
            v-if="course.teachers?.length"
            class="card mt-4 p-6"
          >
            <h2 class="module-title">
              师资介绍
            </h2>
            <div class="mt-4 grid grid-cols-1 gap-4 sm:grid-cols-2">
              <div
                v-for="teacher in course.teachers"
                :key="teacher.name"
                class="flex items-start gap-3"
              >
                <span class="flex size-12 shrink-0 items-center justify-center rounded-full bg-brand-50 text-[16px] font-medium text-brand-500">
                  {{ teacher.name.slice(0, 1) }}
                </span>
                <div>
                  <p class="text-[15px] font-medium text-ink">
                    {{ teacher.name }}
                  </p>
                  <p class="mt-0.5 text-[13px] text-muted">
                    {{ teacher.subject }}
                  </p>
                  <p class="mt-2 text-[13px] leading-[1.7] text-body">
                    {{ teacher.bio }}
                  </p>
                </div>
              </div>
            </div>
          </section>

          <section
            v-if="course.description"
            class="card mt-4 p-6"
          >
            <h2 class="module-title">
              课程详情
            </h2>
            <!-- eslint-disable-next-line vue/no-v-html -->
            <div
              class="prose mt-4 max-w-none text-[14px] leading-[1.8] text-body"
              v-html="course.description"
            />
          </section>
        </div>

        <aside class="hidden w-[320px] shrink-0 lg:block">
          <div class="sticky top-20">
            <CourseAside :course="course" />
          </div>
        </aside>
      </div>

      <section
        v-if="related.length"
        class="section-gap"
      >
        <h2 class="h2">
          相关推荐
        </h2>
        <div class="mt-4 grid grid-cols-1 gap-5 sm:grid-cols-2 lg:grid-cols-3">
          <CourseCard
            v-for="item in related"
            :key="item.id"
            :course="item"
            variant="grid"
          />
        </div>
      </section>

      <div class="fixed inset-x-0 bottom-0 z-30 border-t border-line bg-white p-3 lg:hidden">
        <div class="container-page flex gap-3 px-0">
          <button
            type="button"
            class="btn-gold flex-1"
            @click="openConsult(course.title)"
          >
            免费咨询
          </button>
        </div>
      </div>
    </template>

    <template v-else>
      <h1 class="h1 text-ink">
        未找到课程
      </h1>
      <p class="mt-3 text-body">
        该课程可能已下架或不存在。
      </p>
      <NuxtLink
        to="/courses"
        class="btn-primary mt-6"
      >浏览课程</NuxtLink>
    </template>
  </main>
</template>
