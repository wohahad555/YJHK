<script setup>
const { fetchSchools } = useSiteApi()

const { data: schoolRes } = await useAsyncData('home-schools', () =>
  fetchSchools({ page: 1, pageSize: 6 }), {
  default: () => ({ list: [] })
})

const filteredSchools = computed(() => (schoolRes.value?.list || []).slice(0, 3))
</script>

<template>
  <section
    id="institutions"
    class="section-gap"
  >
    <div class="flex flex-col gap-3 sm:flex-row sm:items-end sm:justify-between">
      <div>
        <h2 class="h2">
          推荐机构
        </h2>
        <p class="mt-1.5 text-[14px] text-body">
          营业执照与办学资质均已审核，可按类型、主营方向筛选合作机构
        </p>
      </div>
      <NuxtLink
        to="/schools"
        class="text-[13px] font-medium text-brand-500 transition hover:underline"
      >
        查看全部
      </NuxtLink>
    </div>

    <div
      v-if="filteredSchools.length"
      class="mt-4 grid grid-cols-1 gap-5 md:grid-cols-2 xl:grid-cols-3"
    >
      <SchoolCard
        v-for="school in filteredSchools"
        :key="school.id"
        :school="school"
      />
    </div>
    <p
      v-else
      class="card mt-4 px-6 py-12 text-center text-[14px] text-muted"
    >
      暂无机构，请先在后台添加
    </p>
  </section>
</template>
