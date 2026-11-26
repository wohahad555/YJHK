<script setup>
const { fetchSchools } = useSiteApi()

const { data: schoolRes } = await useAsyncData(
  'home-trust-schools',
  async () => {
    try {
      // 优先已认证；若后台尚未勾选认证，回退全部机构，避免首页一直空白
      const verified = await fetchSchools({ page: 1, pageSize: 50, verified: 1 })
      if ((verified.list || []).length) {
        return { ...verified, source: 'verified' }
      }
      const all = await fetchSchools({ page: 1, pageSize: 50 })
      return { ...all, source: 'all' }
    } catch {
      return { list: [], total: 0, source: 'verified' }
    }
  },
  { default: () => ({ list: [], total: 0, source: 'verified' }) }
)

const schools = computed(() => schoolRes.value?.list || [])
const total = computed(() => schoolRes.value?.total || 0)
const fromVerified = computed(() => schoolRes.value?.source === 'verified')

const studentsLabel = computed(() => {
  const sum = schools.value.reduce(
    (acc, s) => acc + (Number(s.studentsServed) || 0),
    0
  )
  if (sum <= 0) return { value: '—', unit: '' }
  if (sum >= 10000) {
    return { value: String(Math.floor(sum / 1000) / 10), unit: '万+' }
  }
  return { value: String(sum), unit: '+' }
})

const regionCount = computed(() => {
  const set = new Set(
    schools.value.map(s => (s.region || '').trim()).filter(Boolean)
  )
  return set.size
})

const verifiedCount = computed(() => {
  if (fromVerified.value) return total.value
  return schools.value.filter(s => s.verified).length
})
</script>

<template>
  <section class="section-gap">
    <div class="card px-6 py-6">
      <div class="flex flex-col gap-2 sm:flex-row sm:items-center sm:justify-between">
        <h2 class="h2">
          合作院校与机构
        </h2>
        <span class="t-aux">
          <template v-if="total">
            {{ fromVerified ? '已通过平台资质审核 · ' : '' }}共 {{ total }} 家
          </template>
          <template v-else>
            数据来自后台机构管理
          </template>
        </span>
      </div>
      <div
        v-if="schools.length"
        class="partner-marquee mt-4"
        aria-label="合作机构"
      >
        <div
          class="partner-marquee-track"
          :class="{ 'partner-marquee-track-static': schools.length < 2 }"
        >
          <div class="partner-marquee-group">
            <NuxtLink
              v-for="school in schools"
              :key="school.id"
              :to="`/school/${school.id}`"
              class="logo-wall-item w-[128px] shrink-0 transition-colors hover:border-brand-200 hover:text-brand-500 sm:w-[144px]"
            >
              {{ school.name }}
            </NuxtLink>
          </div>
          <div
            v-if="schools.length > 1"
            class="partner-marquee-group"
            aria-hidden="true"
          >
            <NuxtLink
              v-for="school in schools"
              :key="`dup-${school.id}`"
              :to="`/school/${school.id}`"
              tabindex="-1"
              class="logo-wall-item w-[128px] shrink-0 transition-colors hover:border-brand-200 hover:text-brand-500 sm:w-[144px]"
            >
              {{ school.name }}
            </NuxtLink>
          </div>
        </div>
      </div>
      <p
        v-else
        class="t-aux mt-4 py-5 text-center"
      >
        暂无合作机构，请在管理后台「机构管理」中添加
      </p>
      <div class="mt-5 grid grid-cols-2 gap-4 border-t border-line pt-5 sm:grid-cols-4">
        <div>
          <p class="text-[20px] font-semibold text-brand-500">
            {{ studentsLabel.value }}<span
              v-if="studentsLabel.unit"
              class="ml-1 text-[13px] font-medium"
            >{{ studentsLabel.unit }}</span>
          </p>
          <p class="t-aux mt-1">
            累计服务学员
          </p>
        </div>
        <div>
          <p class="text-[20px] font-semibold text-brand-500">
            {{ total || '—' }}<span
              v-if="total"
              class="ml-1 text-[13px] font-medium"
            >家</span>
          </p>
          <p class="t-aux mt-1">
            合作机构
          </p>
        </div>
        <div>
          <p class="text-[20px] font-semibold text-brand-500">
            {{ verifiedCount || '—' }}
          </p>
          <p class="t-aux mt-1">
            已认证机构
          </p>
        </div>
        <div>
          <p class="text-[20px] font-semibold text-gold-500">
            {{ regionCount || '—' }}<span
              v-if="regionCount"
              class="ml-1 text-[13px] font-medium"
            >地</span>
          </p>
          <p class="t-aux mt-1">
            服务覆盖地区
          </p>
        </div>
      </div>
    </div>
  </section>
</template>
