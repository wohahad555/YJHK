<script setup>
defineProps({
  course: {
    type: Object,
    required: true
  },
  /** grid：首页/详情大竖卡；compact：列表三列紧凑卡 */
  variant: {
    type: String,
    default: 'grid',
    validator: v => ['grid', 'compact'].includes(v)
  }
})
</script>

<template>
  <!-- 列表：三列紧凑竖卡 -->
  <article
    v-if="variant === 'compact'"
    class="card card-lift flex flex-col p-4"
  >
    <NuxtLink
      :to="`/course/${course.id}`"
      class="relative block h-[120px] overflow-hidden rounded-btn"
    >
      <img
        v-if="course.cover"
        :src="course.cover"
        :alt="course.title"
        width="320"
        height="120"
        loading="lazy"
        class="absolute inset-0 h-full w-full object-cover"
      >
      <div
        v-else
        class="absolute inset-0"
        :style="{ background: course.gradient || 'var(--grad-brand, linear-gradient(135deg, var(--brand), var(--brand-2)))' }"
      />
      <span
        v-if="course.badge"
        class="absolute left-2.5 top-2.5 rounded-full bg-white/15 px-2 py-0.5 text-[11px] text-white backdrop-blur-sm"
      >
        {{ course.badge }}
      </span>
    </NuxtLink>

    <div
      v-if="course.schoolId"
      class="mt-3 flex items-center gap-2"
    >
      <span class="flex size-5 items-center justify-center rounded-[6px] bg-brand-50 text-[10px] font-medium text-brand-500">
        {{ course.schoolLogo || course.schoolName?.slice(0, 1) }}
      </span>
      <NuxtLink
        :to="`/school/${course.schoolId}`"
        class="t-aux truncate transition hover:text-brand-500"
      >
        {{ course.schoolName }}
      </NuxtLink>
    </div>

    <h3 class="clamp-2 mt-1.5 min-h-[44px] text-[15px] font-medium leading-[1.5] text-ink">
      <NuxtLink
        :to="`/course/${course.id}`"
        class="transition hover:text-brand-500"
      >
        {{ course.title }}
      </NuxtLink>
    </h3>

    <div class="mt-2.5 flex flex-wrap gap-1.5">
      <span class="rounded-[7px] bg-soft px-2 py-0.5 text-[12px] text-body">{{ course.region }}</span>
      <span class="rounded-[7px] bg-soft px-2 py-0.5 text-[12px] text-body">{{ course.mode }}</span>
    </div>
  </article>

  <!-- 首页 / 机构详情：大竖卡 -->
  <article
    v-else
    class="card card-lift flex flex-col p-5"
  >
    <NuxtLink
      :to="`/course/${course.id}`"
      class="relative block aspect-video overflow-hidden rounded-btn"
    >
      <img
        v-if="course.cover"
        :src="course.cover"
        :alt="course.title"
        width="400"
        height="225"
        loading="lazy"
        class="absolute inset-0 h-full w-full object-cover"
      >
      <div
        v-else
        class="absolute inset-0"
        :style="{ background: course.gradient || 'var(--grad-brand, linear-gradient(135deg, var(--brand), var(--brand-2)))' }"
      />
      <div
        class="absolute inset-0"
        style="background: linear-gradient(180deg, rgba(15,23,42,0.05) 0%, rgba(15,23,42,0.45) 100%)"
      />
      <span
        v-if="course.badge"
        class="absolute left-3 top-3 rounded-full bg-white/15 px-2.5 py-1 text-[12px] text-white backdrop-blur-sm"
      >
        {{ course.badge }}
      </span>
    </NuxtLink>

    <div
      v-if="course.schoolId"
      class="mt-4 flex items-center gap-2"
    >
      <span class="flex size-6 items-center justify-center rounded-[7px] bg-brand-50 text-[11px] font-medium text-brand-500">
        {{ course.schoolLogo || course.schoolName?.slice(0, 1) }}
      </span>
      <NuxtLink
        :to="`/school/${course.schoolId}`"
        class="t-aux transition hover:text-brand-500"
      >
        {{ course.schoolName }}
      </NuxtLink>
    </div>

    <h3 class="clamp-2 mt-2 min-h-[44px] text-[15px] font-medium leading-[1.5] text-ink">
      <NuxtLink
        :to="`/course/${course.id}`"
        class="transition hover:text-brand-500"
      >
        {{ course.title }}
      </NuxtLink>
    </h3>

    <div class="mt-3 flex flex-wrap gap-1.5">
      <span class="rounded-[7px] bg-soft px-2 py-0.5 text-[12px] text-body">{{ course.region }}</span>
      <span class="rounded-[7px] bg-soft px-2 py-0.5 text-[12px] text-body">{{ course.mode }}</span>
    </div>
  </article>
</template>
