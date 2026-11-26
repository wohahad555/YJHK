<script setup>
import { PAGE_KEYWORDS } from '~/utils/seo'

const { openConsult } = useConsult()

useSeoMeta({
  title: '证书查询指引 - 优进好课',
  description: '了解学历证书、职业资格证等常见查询入口与注意事项，优进好课提供报考咨询指引。',
  keywords: PAGE_KEYWORDS.certificate,
  ogTitle: '证书查询指引 - 优进好课',
  ogDescription: '学信网、职业资格等官方渠道查询指引，咨询顾问可协助核对报考信息。'
})

const guides = [
  {
    title: '学历证书（学信网）',
    desc: '高等教育学历证书可在中国高等教育学生信息网（学信网）查询电子注册信息。',
    tips: ['确认姓名、证件号与毕业院校填写一致', '毕业后一般需等待学信网数据更新', '电子注册备案表可按需申请']
  },
  {
    title: '职业资格 / 特种作业证',
    desc: '电工等特种作业操作证、教师资格等，请以对应行业主管部门或考试机构官网查询为准。',
    tips: ['留意证书编号与有效期', '复审换证建议提前 3 个月办理', '不同地区办理窗口可能不同']
  },
  {
    title: '培训结业证明',
    desc: '机构出具的结业证明、培训证明以开课机构公示渠道为准，平台不代为出具证书。',
    tips: ['保存报名与缴费凭证', '结业后向机构索取正式证明', '有疑问可先免费咨询核对']
  }
]
</script>

<template>
  <main class="container-page pt-5 pb-14">
    <section class="card px-6 py-8 md:px-8">
      <p class="text-[12px] tracking-[2px] text-gold-500">
        CERTIFICATE
      </p>
      <h1 class="h1 mt-2 text-ink">
        证书查询指引
      </h1>
      <p class="mt-3 max-w-[680px] text-[15px] leading-[1.7] text-body">
        优进好课为课程展示与咨询平台，不替代官方发证与查验系统。
        以下为常见证书查询方向，具体以主管部门最新公告为准；如需报考或换证协助，可免费咨询。
      </p>
      <button
        type="button"
        class="btn-primary mt-5"
        @click="openConsult('证书查询与报考咨询')"
      >
        免费咨询
      </button>
    </section>

    <section class="section-gap grid grid-cols-1 gap-5 lg:grid-cols-3">
      <article
        v-for="item in guides"
        :key="item.title"
        class="card p-5"
      >
        <h2 class="h3 text-ink">
          {{ item.title }}
        </h2>
        <p class="mt-2 text-[14px] leading-[1.7] text-body">
          {{ item.desc }}
        </p>
        <ul class="mt-4 space-y-2">
          <li
            v-for="tip in item.tips"
            :key="tip"
            class="flex items-start gap-2 text-[13px] text-body"
          >
            <UIcon
              name="i-lucide-check"
              class="mt-0.5 size-4 shrink-0 text-brand-500"
            />
            {{ tip }}
          </li>
        </ul>
      </article>
    </section>

    <section class="section-gap card p-6 text-center md:p-8">
      <h2 class="h2">
        不确定查哪里？
      </h2>
      <p class="t-aux mx-auto mt-2 max-w-[480px]">
        留下手机号与意向证书类型，顾问将协助梳理官方查询入口与办理节点。
      </p>
      <button
        type="button"
        class="btn-primary mt-5"
        @click="openConsult('证书查询与报考咨询')"
      >
        联系顾问
      </button>
    </section>
  </main>
</template>
