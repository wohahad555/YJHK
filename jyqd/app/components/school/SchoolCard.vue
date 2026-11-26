<script setup>
defineProps({
  school: {
    type: Object,
    required: true
  },
  /** grid：首页竖卡；row：院校库横向名录卡 */
  variant: {
    type: String,
    default: 'grid',
    validator: v => ['grid', 'row'].includes(v)
  }
})
</script>

<template>
  <!-- 院校库：横向名录卡 -->
  <article
    v-if="variant === 'row'"
    class="card card-lift flex flex-col gap-4 p-4 sm:flex-row sm:items-center sm:gap-5 sm:p-5"
  >
    <div class="flex min-w-0 flex-1 items-center gap-3">
      <span
        class="flex size-12 shrink-0 items-center justify-center rounded-btn text-[18px] font-medium text-white"
        :style="{ background: school.gradient || 'var(--grad-brand, linear-gradient(135deg, var(--brand), var(--brand-2)))' }"
      >
        {{ school.logoText || school.logo || school.name?.slice(0, 1) }}
      </span>
      <div class="min-w-0">
        <div class="flex flex-wrap items-center gap-2">
          <h3 class="text-[15px] font-medium text-ink">
            <NuxtLink
              :to="`/school/${school.id}`"
              class="transition hover:text-brand-500"
            >
              {{ school.name }}
            </NuxtLink>
          </h3>
          <span
            v-if="school.verified"
            class="inline-flex items-center gap-1 rounded-[7px] border border-gold-400/40 bg-gold-50 px-2 py-0.5 text-[11px] text-gold-500"
          >
            <UIcon
              name="i-lucide-badge-check"
              class="size-[11px]"
            />
            已认证
          </span>
        </div>
        <p class="t-aux mt-0.5">
          在招课程 {{ school.courses }} 门 · {{ school.category }}
        </p>
      </div>
    </div>

    <div class="flex flex-wrap gap-1.5 sm:max-w-[280px] sm:justify-end lg:max-w-[320px]">
      <span
        v-for="tag in school.tags"
        :key="tag"
        class="rounded-[7px] bg-brand-50 px-2 py-0.5 text-[12px] text-brand-500"
      >
        {{ tag }}
      </span>
    </div>

    <div class="flex items-center justify-between gap-4 border-t border-line pt-3 sm:w-[200px] sm:shrink-0 sm:border-0 sm:pt-0 sm:justify-end">
      <span class="t-aux whitespace-nowrap">{{ school.region }} · 成立 {{ school.years }} 年</span>
      <NuxtLink
        :to="`/school/${school.id}`"
        class="inline-flex shrink-0 items-center gap-1 text-[13px] font-medium text-brand-500 transition-all hover:gap-1.5"
      >
        查看主页
        <UIcon
          name="i-lucide-arrow-right"
          class="size-3.5"
        />
      </NuxtLink>
    </div>
  </article>

  <!-- 首页：竖卡 -->
  <article
    v-else
    class="card card-lift p-5"
  >
    <div class="flex items-center gap-3">
      <span
        class="flex size-11 shrink-0 items-center justify-center rounded-btn text-[16px] font-medium text-white"
        :style="{ background: school.gradient || 'var(--grad-brand, linear-gradient(135deg, var(--brand), var(--brand-2)))' }"
      >
        {{ school.logoText || school.logo || school.name?.slice(0, 1) }}
      </span>
      <div class="min-w-0">
        <div class="flex flex-wrap items-center gap-2">
          <h3 class="text-[15px] font-medium text-ink">
            <NuxtLink
              :to="`/school/${school.id}`"
              class="transition hover:text-brand-500"
            >
              {{ school.name }}
            </NuxtLink>
          </h3>
          <span
            v-if="school.verified"
            class="inline-flex items-center gap-1 rounded-[7px] border border-gold-400/40 bg-gold-50 px-2 py-0.5 text-[11px] text-gold-500"
          >
            <UIcon
              name="i-lucide-badge-check"
              class="size-[11px]"
            />
            已认证
          </span>
        </div>
        <p class="t-aux mt-0.5">
          在招课程 {{ school.courses }} 门
        </p>
      </div>
    </div>

    <div class="mt-3 flex flex-wrap gap-1.5">
      <span
        v-for="tag in school.tags"
        :key="tag"
        class="rounded-[7px] bg-brand-50 px-2 py-0.5 text-[12px] text-brand-500"
      >
        {{ tag }}
      </span>
    </div>

    <div class="mt-4 flex items-center justify-between border-t border-line pt-4">
      <span class="t-aux">成立 {{ school.years }} 年</span>
      <NuxtLink
        :to="`/school/${school.id}`"
        class="inline-flex items-center gap-1 text-[14px] font-medium text-brand-500 transition-all hover:gap-2"
      >
        查看主页
        <UIcon
          name="i-lucide-arrow-right"
          class="size-4"
        />
      </NuxtLink>
    </div>
  </article>
</template>
