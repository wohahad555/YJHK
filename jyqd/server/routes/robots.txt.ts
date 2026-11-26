export default defineEventHandler((event) => {
  const config = useRuntimeConfig()
  const base = String(config.public.siteUrl || 'https://www.qihang.com').replace(
    /\/$/,
    ''
  )

  setHeader(event, 'Content-Type', 'text/plain; charset=utf-8')
  setHeader(event, 'Cache-Control', 'public, max-age=3600')

  return `User-agent: *
Allow: /

Disallow: /agent

Sitemap: ${base}/sitemap.xml
`
})
