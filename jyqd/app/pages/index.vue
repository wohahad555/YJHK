<script setup>
import {
  HOME_DESCRIPTION,
  HOME_TITLE,
  PAGE_KEYWORDS,
  SITE_NAME
} from '~/utils/seo'

const config = useRuntimeConfig()
const siteUrl = String(config.public.siteUrl || 'https://www.qihang.com').replace(/\/$/, '')

useSeoMeta({
  title: HOME_TITLE,
  description: HOME_DESCRIPTION,
  keywords: PAGE_KEYWORDS.home,
  ogTitle: SITE_NAME,
  ogDescription: HOME_DESCRIPTION,
  ogType: 'website',
  ogUrl: siteUrl,
  ogSiteName: SITE_NAME
})

useHead({
  link: [{ rel: 'canonical', href: siteUrl + '/' }],
  script: [
    {
      type: 'application/ld+json',
      children: JSON.stringify({
        '@context': 'https://schema.org',
        '@type': 'WebSite',
        name: SITE_NAME,
        alternateName: ['优进HK', '优进好课课程咨询'],
        url: siteUrl,
        description: HOME_DESCRIPTION,
        inLanguage: 'zh-CN',
        potentialAction: {
          '@type': 'SearchAction',
          target: `${siteUrl}/search?q={search_term_string}`,
          'query-input': 'required name=search_term_string'
        }
      })
    },
    {
      type: 'application/ld+json',
      children: JSON.stringify({
        '@context': 'https://schema.org',
        '@type': 'Organization',
        name: SITE_NAME,
        url: siteUrl,
        logo: `${siteUrl}/logo.png`,
        contactPoint: {
          '@type': 'ContactPoint',
          telephone: '+86-166-8429-6556',
          contactType: 'customer service',
          availableLanguage: ['Chinese']
        }
      })
    }
  ]
})
</script>

<template>
  <main class="container-page pt-5 pb-14">
    <HomeHero />
    <HomeCategories />
    <HomeCourses />
    <HomeSchools />
    <HomePartner />
    <HomeNews />
    <HomeTrust />
  </main>
</template>
