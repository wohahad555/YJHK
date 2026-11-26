const base = 'http://localhost:3001/api';
const { getRequiredEnv, loadEnv } = require('./load-env');

loadEnv();
const adminUsername = getRequiredEnv('ADMIN_USERNAME');
const adminPassword = getRequiredEnv('ADMIN_PASSWORD');

async function req(method, path, body, token) {
  const headers = { 'Content-Type': 'application/json' };
  if (token) headers.Authorization = `Bearer ${token}`;
  const res = await fetch(`${base}${path}`, {
    method,
    headers,
    body: body ? JSON.stringify(body) : undefined,
  });
  const json = await res.json();
  return { status: res.status, json };
}

(async () => {
  const results = [];

  // 1. create lead
  const lead = await req('POST', '/leads', {
    phone: '13800138000',
    course: '2026年成人高考专升本全程班',
    source_page: '/course/1',
    source_title: '2026年成人高考专升本全程班',
    source_type: 'course',
    search_keyword: '成考报名',
    referrer: 'https://www.baidu.com/s?wd=成考报名',
  });
  results.push(['POST /leads', lead.status, lead.json.code, lead.json.data]);

  // invalid phone
  const badLead = await req('POST', '/leads', {
    phone: '123',
    course: 'test',
    source_page: '/',
  });
  results.push(['POST /leads bad phone', badLead.status, badLead.json.code, badLead.json.message]);

  // 2. admin login
  const login = await req('POST', '/admin/login', {
    username: adminUsername,
    password: adminPassword,
  });
  results.push(['POST /admin/login', login.status, login.json.code, !!login.json.data?.token]);
  const token = login.json.data?.token;

  // wrong password
  const badLogin = await req('POST', '/admin/login', {
    username: adminUsername,
    password: 'wrong',
  });
  results.push(['POST /admin/login bad', badLogin.status, badLogin.json.code]);

  // 3. admin leads
  const leads = await req('GET', '/admin/leads', null, token);
  results.push(['GET /admin/leads', leads.status, leads.json.code, leads.json.data?.total]);

  // 4. patch lead status
  const leadId = lead.json.data?.id;
  if (leadId) {
    const patched = await req('PATCH', `/admin/leads/${leadId}`, { status: '已联系' }, token);
    results.push(['PATCH /admin/leads', patched.status, patched.json.code, patched.json.data?.status]);
  }

  // 5. create article via admin
  const article = await req(
    'POST',
    '/admin/articles',
    {
      title: '成考报名指南',
      category: '资讯',
      summary: '摘要',
      content: '<p>正文</p>',
      cover: 'https://example.com/a.png',
      publishedAt: new Date().toISOString(),
    },
    token,
  );
  results.push(['POST /admin/articles', article.status, article.json.code, article.json.data?.id]);

  // 6. public articles
  const articles = await req('GET', '/articles');
  results.push(['GET /articles', articles.status, articles.json.code, articles.json.data?.total]);

  // 7. create banner
  const banner = await req(
    'POST',
    '/admin/banners',
    {
      title: '首页轮播',
      image: 'https://example.com/b.png',
      sort: 1,
      enabled: 1,
    },
    token,
  );
  results.push(['POST /admin/banners', banner.status, banner.json.code, banner.json.data?.id]);

  const banners = await req('GET', '/banners');
  results.push(['GET /banners', banners.status, banners.json.code, Array.isArray(banners.json.data) ? banners.json.data.length : -1]);

  // 8. stats
  const stats = await req('GET', '/admin/stats', null, token);
  results.push(['GET /admin/stats', stats.status, stats.json.code, stats.json.data]);

  // 9. admin school create
  const school = await req(
    'POST',
    '/admin/schools',
    { name: '测试机构', category: '技能培训', verified: 0 },
    token,
  );
  results.push(['POST /admin/schools', school.status, school.json.code, school.json.data?.id]);

  // 10. unauthorized
  const noAuth = await req('GET', '/admin/stats');
  results.push(['GET /admin/stats noauth', noAuth.status, noAuth.json.code]);

  // 11. swagger
  const docs = await fetch('http://localhost:3001/api/docs');
  results.push(['GET /api/docs', docs.status]);

  for (const row of results) {
    console.log(JSON.stringify(row));
  }
})();
