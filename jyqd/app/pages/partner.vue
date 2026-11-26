<script setup>
import { PAGE_KEYWORDS } from '~/utils/seo'
import { SITE_PHONE, SITE_PHONE_TEL, SITE_WECHAT_QR } from '~/utils/siteContact'

useSeoMeta({
  title: '机构入驻 - 优进好课',
  description: '入驻优进好课平台，了解入驻流程与资质要求，联系商务团队开通机构主页并上架课程。',
  keywords: PAGE_KEYWORDS.partner,
  ogTitle: '机构入驻 - 优进好课',
  ogDescription: '提交合作意向，完成资质审核后即可开通机构主页、上架课程。'
})

const steps = [
  {
    step: '01',
    title: '提交合作意向',
    desc: '通过电话或微信联系商务团队，说明机构类型、主营课程与合作诉求。'
  },
  {
    step: '02',
    title: '提交资质材料',
    desc: '按要求提供营业执照、办学许可等相关证明，由平台进行审核。'
  },
  {
    step: '03',
    title: '审核开通主页',
    desc: '审核通过后开通机构主页，配置基础信息与展示内容。'
  },
  {
    step: '04',
    title: '上架课程获客',
    desc: '自主上架课程，接收学员咨询线索，平台持续提供流量与运营支持。'
  }
]

const requirements = [
  '依法登记的教育培训或相关服务机构，证照齐全、有效',
  '具备办学许可、培训资质或行业认可证明（按品类核验）',
  '课程信息真实可查，宣传内容合规，无重大投诉与违规记录',
  '愿意配合平台审核、线索跟进与服务质量抽查'
]

const contacts = [
  {
    icon: 'i-lucide-phone',
    label: '商务热线',
    value: SITE_PHONE,
    href: SITE_PHONE_TEL
  },
  {
    icon: 'i-lucide-message-circle',
    label: '微信咨询',
    value: '扫码添加招生顾问',
    qr: SITE_WECHAT_QR
  }
  // {
  //   icon: 'i-lucide-map-pin',
  //   label: '办公地址',
  //   value: '北京市朝阳区建国路 88 号'
  // },
  // {
  //   icon: 'i-lucide-clock',
  //   label: '工作时间',
  //   value: '周一至周日 9:00-21:00'
  // }
]
</script>

<template>
  <main class="container-page pt-5 pb-14">
    <section class="card px-6 py-8 md:px-8">
      <p class="text-[12px] tracking-[2px] text-gold-500">
        PARTNER PROGRAM
      </p>
      <h1 class="h1 mt-2 text-ink">
        机构入驻
      </h1>
      <p class="mt-3 max-w-[640px] text-[15px] leading-[1.7] text-body">
        入驻优进好课，获取精准生源。自主上架课程，实时查看线索，平台全程提供资质审核与流量支持。
        当前以商务对接方式开通合作，请按流程准备材料后联系我们。
      </p>
      <div class="mt-5 flex flex-wrap items-center gap-x-6 gap-y-2">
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
      <div class="mt-6 flex flex-wrap gap-3">
        <a
          href="#contact"
          class="btn-primary px-6"
        >
          联系商务入驻
        </a>
        <a
          href="#process"
          class="inline-flex items-center gap-1 text-[14px] font-medium text-brand-500 transition-all hover:gap-2"
        >
          查看入驻流程
          <UIcon
            name="i-lucide-arrow-right"
            class="size-4"
          />
        </a>
      </div>
    </section>

    <section
      id="process"
      class="section-gap scroll-mt-20"
    >
      <div class="mb-4">
        <h2 class="h2">
          入驻流程
        </h2>
        <p class="t-aux mt-1">
          四步完成合作开通，全程由商务与运营团队跟进
        </p>
      </div>
      <div class="grid grid-cols-1 gap-4 md:grid-cols-2 xl:grid-cols-4">
        <article
          v-for="item in steps"
          :key="item.step"
          class="card relative p-5"
        >
          <span class="text-[13px] font-medium tracking-[1px] text-gold-500">
            {{ item.step }}
          </span>
          <h3 class="h3 mt-2 text-ink">
            {{ item.title }}
          </h3>
          <p class="mt-2 text-[13px] leading-[1.7] text-body">
            {{ item.desc }}
          </p>
        </article>
      </div>
    </section>

    <section
      id="requirements"
      class="section-gap scroll-mt-20"
    >
      <div class="card p-6 md:p-7">
        <h2 class="h2">
          资质要求
        </h2>
        <p class="t-aux mt-1">
          平台对合作机构进行基础核验，保障学员咨询可信度
        </p>
        <ul class="mt-5 space-y-3">
          <li
            v-for="item in requirements"
            :key="item"
            class="flex items-start gap-2.5 text-[14px] leading-[1.7] text-body"
          >
            <UIcon
              name="i-lucide-shield-check"
              class="mt-0.5 size-4 shrink-0 text-brand-500"
            />
            <span>{{ item }}</span>
          </li>
        </ul>
      </div>
    </section>

    <section
      id="contact"
      class="section-gap scroll-mt-20"
    >
      <div class="mb-4">
        <h2 class="h2">
          商务合作
        </h2>
        <p class="t-aux mt-1">
          准备好材料后，直接联系我们开通入驻
        </p>
      </div>
      <div class="grid grid-cols-1 gap-4 sm:grid-cols-2">
        <component
          :is="item.href ? 'a' : 'div'"
          v-for="item in contacts"
          :key="item.label"
          :href="item.href"
          class="card flex items-start gap-3 p-5 transition-colors"
          :class="item.href ? 'hover:border-brand-200' : ''"
        >
          <div class="flex size-10 shrink-0 items-center justify-center rounded-[10px] bg-brand-50 text-brand-500">
            <UIcon
              :name="item.icon"
              class="size-5"
            />
          </div>
          <div>
            <p class="t-aux">
              {{ item.label }}
            </p>
            <p class="mt-1 text-[15px] font-medium text-ink">
              {{ item.value }}
            </p>
            <img
              v-if="item.qr"
              :src="item.qr"
              alt="微信咨询二维码"
              width="96"
              height="96"
              class="mt-3 size-24 rounded-btn border border-line bg-white p-1"
              loading="lazy"
            >
          </div>
        </component>
      </div>
    </section>
  </main>
</template>
