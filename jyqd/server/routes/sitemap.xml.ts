/** 静态主要栏目 sitemap，便于搜索引擎发现核心入口页 */

const STATIC_PATHS = [
  '/',
  '/courses',
  '/schools',
  '/news',
  '/about',
  '/partner',
  '/certificate',
  '/feedback',
  '/search'
]

function escapeXml(s: string) {
  return s
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;')
}

export default defineEventHandler((event) => {
  const config = useRuntimeConfig()
  const base = String(config.public.siteUrl || 'https://www.qihang.com').replace(
    /\/$/,
    ''
  )
  const lastmod = new Date().toISOString().slice(0, 10)

  const urls = STATIC_PATHS.map((path) => {
    const loc = `${base}${path === '/' ? '/' : path}`
    const priority = path === '/' ? '1.0' : path === '/courses' || path === '/schools' ? '0.9' : '0.7'
    return `  <url>
    <loc>${escapeXml(loc)}</loc>
    <lastmod>${lastmod}</lastmod>
    <changefreq>daily</changefreq>
    <priority>${priority}</priority>
  </url>`
  }).join('\n')

  setHeader(event, 'Content-Type', 'application/xml; charset=utf-8')
  setHeader(event, 'Cache-Control', 'public, max-age=3600')

  return `<?xml version="1.0" encoding="UTF-8"?>
<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">
${urls}
</urlset>
`
})
