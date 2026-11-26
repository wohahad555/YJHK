<script setup>
import { SITE_PHONE, SITE_PHONE_TEL } from '~/utils/siteContact'

defineProps({
  course: {
    type: Object,
    required: true
  }
})

const { openConsult } = useConsult()
</script>

<template>
  <div class="card p-6">
    <p class="mt-0 flex items-center gap-1.5 text-[13px] text-body">
      <UIcon
        name="i-lucide-check-circle"
        class="size-3.5 text-ok"
      />
      {{ course.deadlineText }}
    </p>
    <p class="mt-1.5 flex items-center gap-1.5 text-[13px] text-body">
      <UIcon
        name="i-lucide-check-circle"
        class="size-3.5 text-ok"
      />
      全程免费咨询 · 不收取服务费
    </p>

    <button
      type="button"
      class="btn-gold mt-5 w-full"
      @click="openConsult(course.title)"
    >
      <UIcon
        name="i-lucide-message-circle"
        class="size-4"
      />
      免费咨询
    </button>
    <button
      type="button"
      class="btn-primary mt-3 w-full"
      style="height: 44px; font-size: 15px"
      @click="openConsult(course.title)"
    >
      <UIcon
        name="i-lucide-edit-3"
        class="size-4"
      />
      立即报名
    </button>

    <div class="mt-5 border-t border-line pt-5">
      <p class="text-[13px] text-body">
        咨询电话
      </p>
      <a
        :href="SITE_PHONE_TEL"
        class="mt-1 block text-[18px] font-semibold text-brand-500"
      >{{ SITE_PHONE }}</a>
      <p class="t-aux mt-1">
        周一至周日 9:00-21:00
      </p>
    </div>

    <div class="mt-5 border-t border-line pt-5">
      <p class="text-[13px] text-body">
        机构资质
      </p>
      <div class="mt-2 grid grid-cols-2 gap-2">
        <div
          v-for="cert in course.certs"
          :key="cert"
          class="flex h-16 items-center justify-center rounded-[8px] border border-line bg-page text-[12px] text-muted"
        >
          {{ cert }}
        </div>
      </div>
    </div>
  </div>
</template>
