<script setup>
const { fetchCourses, fetchOptions } = useSiteApi()

const courseTab = ref('全部')
const courseSort = ref('hot')
const HOME_COURSE_LIMIT = 6

const { data: options } = await useAsyncData('home-options', () => fetchOptions(), {
  default: () => ({ courseCategories: [] })
})

const { data: courseRes } = await useAsyncData('home-courses', () =>
  fetchCourses({ page: 1, pageSize: 30 }), {
  default: () => ({ list: [], total: 0 })
})

const courseCategories = computed(() => {
  const cats = options.value?.courseCategories || []
  return ['全部', ...cats]
})

const filteredCourses = computed(() => {
  let list = courseRes.value?.list || []
  if (courseTab.value !== '全部') {
    list = list.filter(c => c.category === courseTab.value)
  }
  const sorted = [...list]
  if (courseSort.value === 'new') {
    sorted.reverse()
  } else {
    sorted.sort((a, b) => b.students - a.students)
  }
  return sorted.slice(0, HOME_COURSE_LIMIT)
})
</script>

<template>
  <section
    id="courses"
    class="section-gap"
  >
    <div class="flex items-end justify-between gap-4">
      <div>
        <h2 class="h2">
          热门课程
        </h2>
        <p class="mt-1.5 text-[14px] text-body">
          近 7 天学员咨询量最高的课程，全部由平台已认证机构开设
        </p>
      </div>
      <NuxtLink
        to="/courses"
        class="flex shrink-0 items-center gap-1 text-[14px] font-medium text-brand-500 transition-all hover:gap-2"
      >
        更多课程
        <UIcon
          name="i-lucide-arrow-right"
          class="size-4"
        />
      </NuxtLink>
    </div>

    <div class="mt-4 flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
      <div class="flex flex-wrap items-center gap-1">
        <button
          v-for="tab in courseCategories"
          :key="tab"
          type="button"
          class="tab"
          :class="{ 'is-active': courseTab === tab }"
          @click="courseTab = tab"
        >
          {{ tab }}
        </button>
      </div>
      <select
        v-model="courseSort"
        class="h-8 w-fit rounded-[8px] border border-line bg-white px-2.5 text-[13px] text-body outline-none focus:border-brand-500"
      >
        <option value="hot">
          按人气
        </option>
        <option value="new">
          按最新
        </option>
      </select>
    </div>

    <div
      v-if="filteredCourses.length"
      class="mt-4 grid grid-cols-1 gap-5 md:grid-cols-2 xl:grid-cols-3"
    >
      <CourseCard
        v-for="course in filteredCourses"
        :key="course.id"
        :course="course"
      />
    </div>
    <p
      v-else
      class="card mt-4 px-6 py-12 text-center text-[14px] text-muted"
    >
      暂无课程，请先在后台添加并上架
    </p>
  </section>
</template>
