<script setup>
import { PAGE_KEYWORDS } from '~/utils/seo'
import { SITE_PHONE, SITE_PHONE_TEL } from '~/utils/siteContact'

const { openConsult } = useConsult()

useSeoMeta({
  title: '投诉建议 - 优进好课',
  description: '向优进好课提交投诉或改进建议，我们会尽快核实并反馈处理结果。',
  keywords: PAGE_KEYWORDS.feedback,
  ogTitle: '投诉建议 - 优进好课',
  ogDescription: '服务投诉、内容纠错与合作建议均可在此反馈。'
})

const name = ref('')
const phone = ref('')
const type = ref('服务投诉')
const content = ref('')
const phoneError = ref('')
const submitted = ref(false)
const loading = ref(false)

const types = ['服务投诉', '内容纠错', '合作建议', '其他']

function validatePhone(value) {
  if (!value) return '请填写手机号'
  if (!/^1[3-9]\d{9}$/.test(value)) return '请输入正确的 11 位手机号'
  return ''
}

async function onSubmit() {
  phoneError.value = validatePhone(phone.value)
  if (phoneError.value || !content.value.trim()) return

  loading.value = true
  try {
    const { submitFeedback } = useSiteApi()
    await submitFeedback({
      name: name.value.trim() || undefined,
      phone: phone.value.trim(),
      type: type.value,
      content: content.value.trim()
    })
    submitted.value = true
  } catch (err) {
    phoneError.value = err?.statusMessage || err?.message || '提交失败，请稍后重试'
  } finally {
    loading.value = false
  }
}
</script>

<template>
  <main class="container-page pt-5 pb-14">
    <section class="card px-6 py-8 md:px-8">
      <p class="text-[12px] tracking-[2px] text-gold-500">
        FEEDBACK
      </p>
      <h1 class="h1 mt-2 text-ink">
        投诉建议
      </h1>
      <p class="mt-3 max-w-[640px] text-[15px] leading-[1.7] text-body">
        如对课程信息、机构服务或平台体验有疑问，请留下联系方式与具体情况。
        我们会在工作时间内核实处理；紧急问题可拨打
        <a
          :href="SITE_PHONE_TEL"
          class="font-medium text-brand-500"
        >{{ SITE_PHONE }}</a>。
      </p>
    </section>

    <section class="section-gap mx-auto max-w-[640px]">
      <div
        v-if="submitted"
        class="card p-8 text-center"
      >
        <div class="mx-auto flex size-14 items-center justify-center rounded-full bg-ok-soft text-ok">
          <UIcon
            name="i-lucide-check"
            class="size-7"
          />
        </div>
        <h2 class="h3 mt-4 text-ink">
          提交成功
        </h2>
        <p class="t-aux mt-2">
          感谢反馈，我们会尽快与您联系。
        </p>
        <NuxtLink
          to="/"
          class="btn-secondary mt-6 inline-flex"
        >
          返回首页
        </NuxtLink>
      </div>

      <form
        v-else
        class="card space-y-5 p-6 md:p-8"
        @submit.prevent="onSubmit"
      >
        <div>
          <label class="mb-1.5 block text-[13px] font-medium text-ink">反馈类型</label>
          <div class="flex flex-wrap gap-2">
            <button
              v-for="item in types"
              :key="item"
              type="button"
              class="tab"
              :class="{ 'is-active': type === item }"
              @click="type = item"
            >
              {{ item }}
            </button>
          </div>
        </div>

        <div>
          <label class="mb-1.5 block text-[13px] font-medium text-ink">姓名（选填）</label>
          <input
            v-model="name"
            type="text"
            class="w-full rounded-btn border border-line bg-white px-3 py-2.5 text-[14px] text-ink outline-none focus:border-brand-500"
            placeholder="怎么称呼您"
          >
        </div>

        <div>
          <label class="mb-1.5 block text-[13px] font-medium text-ink">手机号</label>
          <input
            v-model="phone"
            type="tel"
            maxlength="11"
            class="w-full rounded-btn border border-line bg-white px-3 py-2.5 text-[14px] text-ink outline-none focus:border-brand-500"
            :class="phoneError ? 'border-err' : ''"
            placeholder="11 位手机号"
            @blur="phoneError = validatePhone(phone)"
          >
          <p
            v-if="phoneError"
            class="mt-1 text-[12px] text-err"
          >
            {{ phoneError }}
          </p>
        </div>

        <div>
          <label class="mb-1.5 block text-[13px] font-medium text-ink">详细说明</label>
          <textarea
            v-model="content"
            rows="5"
            required
            class="w-full resize-y rounded-btn border border-line bg-white px-3 py-2.5 text-[14px] text-ink outline-none focus:border-brand-500"
            placeholder="请描述问题、涉及课程/机构名称，以及您期望的处理方式"
          />
        </div>

        <div class="flex flex-wrap items-center gap-3">
          <button
            type="submit"
            class="btn-primary"
            :disabled="loading"
          >
            {{ loading ? '提交中…' : '提交反馈' }}
          </button>
          <button
            type="button"
            class="btn-secondary"
            @click="openConsult('投诉建议相关咨询')"
          >
            直接咨询顾问
          </button>
        </div>
      </form>
    </section>
  </main>
</template>
