<script setup>
import { PAGE_KEYWORDS } from '~/utils/seo'
import { SITE_PHONE, SITE_PHONE_TEL, SITE_WECHAT_QR } from '~/utils/siteContact'

useSeoMeta({
  title: '平台介绍 - 优进好课',
  description: '了解优进好课：连接学员与合作机构的课程展示平台，提供课程查询、机构对比与免费咨询。',
  keywords: PAGE_KEYWORDS.about,
  ogTitle: '平台介绍 - 优进好课',
  ogDescription: '展示优质课程与合作机构，让每一次咨询都清晰、可信、可追踪。'
})

const highlights = [
  {
    icon: 'i-lucide-building-2',
    title: '严选合作机构',
    desc: '入驻机构需通过资质审核，证照与办学许可公示，信息可查可核。'
  },
  {
    icon: 'i-lucide-book-open',
    title: '课程透明展示',
    desc: '覆盖学历提升、职业资格、技能培训等品类。'
  },
  {
    icon: 'i-lucide-message-circle',
    title: '免费咨询留资',
    desc: '一键提交意向，招生顾问跟进，搜索关键词与来源页面可追溯。'
  },
  {
    icon: 'i-lucide-shield-check',
    title: '合规可追踪',
    desc: '线索与来源留痕，便于机构与平台共同保障咨询服务质量。'
  }
]
</script>

<template>
  <main class="container-page pt-5 pb-14">
    <section class="card px-6 py-8 md:px-8">
      <p class="text-[12px] tracking-[2px] text-gold-500">
        ABOUT
      </p>
      <h1 class="h1 mt-2 text-ink">
        平台介绍
      </h1>
      <p class="mt-3 max-w-[680px] text-[15px] leading-[1.7] text-body">
        优进好课是连接学员与合作机构的课程展示平台。我们聚焦课程查询、机构对比与免费咨询，帮助学员用更清晰的信息做出报考选择。
      </p>
    </section>

    <section class="section-gap">
      <h2 class="h2">
        我们做什么
      </h2>
      <p class="mt-1.5 text-[14px] text-body">
        以 SEO 友好的内容展示与线索收集为核心，服务学员咨询与机构获客。
      </p>
      <div class="mt-5 grid grid-cols-1 gap-5 sm:grid-cols-2">
        <article
          v-for="item in highlights"
          :key="item.title"
          class="card p-5"
        >
          <div class="flex size-10 items-center justify-center rounded-full bg-brand-50 text-brand-500">
            <UIcon
              :name="item.icon"
              class="size-5"
            />
          </div>
          <h3 class="h3 mt-4 text-ink">
            {{ item.title }}
          </h3>
          <p class="t-aux mt-2 leading-[1.7]">
            {{ item.desc }}
          </p>
        </article>
      </div>
    </section>

    <section class="section-gap card p-6 md:p-8">
      <h2 class="h2">
        联系方式
      </h2>
      <p class="mt-2 text-[14px] text-body">
        客服热线
        <a
          :href="SITE_PHONE_TEL"
          class="font-medium text-brand-500"
        >{{ SITE_PHONE }}</a>
        ，也可微信扫码咨询。
      </p>
      <img
        :src="SITE_WECHAT_QR"
        alt="微信咨询二维码"
        width="112"
        height="112"
        class="mt-4 size-[112px] rounded-btn border border-line bg-white p-1.5"
        loading="lazy"
      >
      <div class="mt-5 flex flex-wrap gap-3">
        <NuxtLink
          to="/courses"
          class="btn-primary"
        >
          浏览课程
        </NuxtLink>
        <NuxtLink
          to="/partner"
          class="btn-secondary"
        >
          机构入驻
        </NuxtLink>
      </div>
    </section>
  </main>
</template>
