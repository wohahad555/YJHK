<script setup>
import {
  PAGE_KEYWORDS,
  SITE_DEFAULT_DESCRIPTION,
  SITE_DEFAULT_TITLE,
  SITE_NAME
} from '~/utils/seo'

useHead({
  htmlAttrs: {
    lang: 'zh-CN'
  },
  link: [
    { rel: 'icon', href: '/logo-icon.png', type: 'image/png' }
  ]
})

useSeoMeta({
  title: SITE_DEFAULT_TITLE,
  description: SITE_DEFAULT_DESCRIPTION,
  keywords: PAGE_KEYWORDS.home,
  ogTitle: SITE_NAME,
  ogDescription: '展示优质课程与合作机构，提供免费咨询与报考指引',
  ogType: 'website',
  ogSiteName: SITE_NAME,
  twitterCard: 'summary_large_image',
  robots: 'index,follow'
})
</script>

<template>
  <UApp>
    <AppHeader />
    <NuxtPage />
    <AppFooter />
    <ConsultFloat />
    <ConsultModal />
  </UApp>
</template>
