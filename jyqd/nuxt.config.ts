// https://nuxt.com/docs/api/configuration/nuxt-config
export default defineNuxtConfig({
  modules: [
    '@nuxt/eslint',
    '@nuxt/ui'
  ],

  // 子目录组件保持原名（AppHeader，而非 LayoutAppHeader）
  components: [
    { path: '~/components', pathPrefix: false }
  ],

  devtools: {
    enabled: true
  },

  css: ['~/assets/css/main.css'],

  // 国内网络访问不了 fonts.google.com，禁用 Google 字体源，避免启动超时报错
  colorMode: {
    preference: 'light',
    fallback: 'light',
    classSuffix: ''
  },

  runtimeConfig: {
    apiProxy: process.env.NUXT_API_PROXY || 'http://localhost:3001',
    public: {
      apiBase: process.env.NUXT_PUBLIC_API_BASE || '/api',
      /** 生产域名，用于 sitemap / JSON-LD / canonical */
      siteUrl: process.env.NUXT_PUBLIC_SITE_URL || 'https://www.qihang.com'
    }
  },

  app: {
    head: {
      htmlAttrs: { lang: 'zh-CN' },
      title: '优进好课 - 学历提升_职业资格_技能培训课程咨询',
      meta: [
        { charset: 'utf-8' },
        { name: 'viewport', content: 'width=device-width, initial-scale=1' },
        {
          name: 'keywords',
          content:
            '优进好课,优进HK,课程咨询,培训课程,学历提升,成人高考,自考,专升本,职业资格,技能培训,K12辅导,语言培训,留学服务,考研培训,证书查询'
        },
        {
          name: 'description',
          content:
            '优进好课是课程与机构展示平台，覆盖学历提升、职业资格、技能培训、K12辅导、语言培训、留学服务等品类，提供课程查询、机构对比与免费咨询。'
        },
        { name: 'author', content: '优进好课' },
        { name: 'robots', content: 'index,follow' }
      ],
      link: [{ rel: 'icon', href: '/logo-icon.png', type: 'image/png' }]
    }
  },

  routeRules: {
    // 首页依赖接口，不做静态预渲染
    '/': { ssr: true },
    '/sitemap.xml': { headers: { 'Content-Type': 'application/xml; charset=utf-8' } }
  },

  compatibilityDate: '2026-06-30',

  eslint: {
    config: {
      stylistic: {
        commaDangle: 'never',
        braceStyle: '1tbs'
      }
    }
  },

  fonts: {
    providers: {
      google: false,
      googleicons: false
    }
  },

  // Windows + Nuxt 4.6.0：避免 SSR 500「Either manifest or precomputed data must be provided」
  // 见 https://github.com/nuxt/nuxt/issues/36467 ；升级到 4.6.1+ 后可去掉
  nitro: {
    externals: {
      inline: [/[\\/]node_modules[\\/]nuxt[\\/]dist[\\/]/]
    }
  }
})
