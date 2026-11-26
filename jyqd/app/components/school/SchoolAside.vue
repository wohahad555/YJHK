<script setup>
defineProps({
  school: {
    type: Object,
    required: true
  }
})

const { openConsult } = useConsult()
</script>

<template>
  <div class="flex flex-col gap-4">
    <div class="card p-6">
      <h2 class="text-[16px] font-medium text-ink">
        联系机构
      </h2>
      <div class="mt-4 flex flex-col gap-3 text-[14px] text-body">
        <div class="flex items-center gap-2">
          <UIcon
            name="i-lucide-phone"
            class="size-4 text-brand-500"
          />
          <a
            :href="school.phone ? `tel:${String(school.phone).replace(/-/g, '')}` : undefined"
            class="transition hover:text-brand-500"
          >{{ school.phone || '暂无电话' }}</a>
        </div>
        <div class="flex items-start gap-2">
          <UIcon
            name="i-lucide-map-pin"
            class="mt-0.5 size-4 shrink-0 text-brand-500"
          />
          <span>{{ school.address }}</span>
        </div>
        <div class="flex items-center gap-2">
          <UIcon
            name="i-lucide-clock"
            class="size-4 text-brand-500"
          />
          <span>{{ school.hours }}</span>
        </div>
      </div>
      <button
        type="button"
        class="btn-primary mt-5 w-full"
        @click="openConsult(`${school.name} · 机构咨询`)"
      >
        免费咨询
      </button>
    </div>

    <div class="card p-6">
      <h2 class="text-[16px] font-medium text-ink">
        数据概览
      </h2>
      <div class="mt-4 grid grid-cols-2 gap-4">
        <div>
          <p class="text-[22px] font-semibold leading-none text-brand-500">
            {{ school.courses }}
          </p>
          <p class="t-aux mt-1.5">
            在招课程
          </p>
        </div>
        <div>
          <p class="text-[22px] font-semibold leading-none text-brand-500">
            {{ school.studentsServed }}<span class="ml-0.5 text-[12px]">+</span>
          </p>
          <p class="t-aux mt-1.5">
            累计学员
          </p>
        </div>
        <div>
          <p class="text-[22px] font-semibold leading-none text-brand-500">
            {{ school.years }}<span class="ml-0.5 text-[12px]">年</span>
          </p>
          <p class="t-aux mt-1.5">
            成立年限
          </p>
        </div>
        <div>
          <p class="text-[22px] font-semibold leading-none text-brand-500">
            {{ school.provinces }}<span class="ml-0.5 text-[12px]">省</span>
          </p>
          <p class="t-aux mt-1.5">
            服务覆盖
          </p>
        </div>
      </div>
    </div>
  </div>
</template>
