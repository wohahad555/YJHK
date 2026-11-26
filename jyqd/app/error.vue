<script setup>
import { SITE_PHONE } from '~/utils/siteContact'

const props = defineProps({
  error: {
    type: Object,
    default: null
  }
})

const statusCode = computed(() => props.error?.statusCode || 500)
const isNotFound = computed(() => statusCode.value === 404)

const title = computed(() => (
  isNotFound.value ? '页面不存在 - 优进好课' : '出错了 - 优进好课'
))

useSeoMeta({
  title,
  description: '优进好课课程与机构展示平台'
})

function handleClear() {
  clearError({ redirect: '/' })
}
</script>

<template>
  <div class="flex min-h-screen flex-col bg-page">
    <AppHeader />
    <main class="container-page flex flex-1 flex-col items-center justify-center py-20 text-center">
      <p class="text-[56px] font-semibold leading-none text-brand-500">
        {{ statusCode }}
      </p>
      <h1 class="h1 mt-4 text-ink">
        {{ isNotFound ? '页面不存在' : '服务暂时不可用' }}
      </h1>
      <p class="mt-3 max-w-[420px] text-[15px] leading-[1.7] text-body">
        {{ isNotFound
          ? '您访问的页面可能已下线或地址有误，请返回首页继续浏览课程与机构。'
          : `系统繁忙，请稍后再试。如持续出现，可拨打客服热线 ${SITE_PHONE}。` }}
      </p>
      <div class="mt-8 flex flex-wrap items-center justify-center gap-3">
        <button
          type="button"
          class="btn-primary"
          @click="handleClear"
        >
          返回首页
        </button>
        <NuxtLink
          to="/courses"
          class="btn-secondary"
        >
          浏览课程
        </NuxtLink>
      </div>
    </main>
    <AppFooter />
  </div>
</template>
