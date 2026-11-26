<template>
  <section
    id="partner"
    class="section-gap"
  >
    <div class="card relative overflow-hidden p-7">
      <div class="relative flex flex-col items-start justify-between gap-6 md:flex-row md:items-center">
        <div class="max-w-[560px]">
          <p class="text-[12px] tracking-[2px] text-gold-500">
            PARTNER PROGRAM
          </p>
          <h2 class="mt-2 text-[22px] font-semibold text-ink">
            机构入驻
          </h2>
          <p class="mt-2 text-[14px] leading-[1.7] text-body">
            入驻优进好课，获取精准生源。自主上架课程，实时查看线索与报名数据，平台全程提供资质审核与流量支持。
          </p>
          <div class="mt-4 flex flex-wrap items-center gap-x-6 gap-y-2">
            <span
              v-for="text in ['免费入驻', '自主上架课程', '实时查看线索']"
              :key="text"
              class="flex items-center gap-1.5 text-[13px] text-body"
            >
              <UIcon
                name="i-lucide-check"
                class="size-3.5 text-brand-500"
              />
              {{ text }}
            </span>
          </div>
        </div>
        <div class="flex shrink-0 items-center gap-3">
          <NuxtLink
            to="/partner#contact"
            class="btn-primary px-6"
          >
            申请入驻
          </NuxtLink>
          <NuxtLink
            to="/partner#process"
            class="inline-flex items-center gap-1 text-[14px] font-medium text-brand-500 transition-all hover:gap-2"
          >
            查看入驻流程
            <UIcon
              name="i-lucide-arrow-right"
              class="size-4"
            />
          </NuxtLink>
        </div>
      </div>
    </div>
  </section>
</template>
