import { createRouter, createWebHistory } from 'vue-router'
import { useAuthStore } from '@/stores/auth'

const routes = [
  {
    path: '/',
    redirect: '/admin/dashboard',
  },
  {
    path: '/admin/login',
    name: 'Login',
    component: () => import('@/views/login/index.vue'),
    meta: { layout: 'blank', public: true, title: '登录' },
  },
  {
    path: '/admin',
    component: () => import('@/layouts/AdminLayout.vue'),
    redirect: '/admin/dashboard',
    children: [
      {
        path: 'dashboard',
        name: 'Dashboard',
        component: () => import('@/views/dashboard/index.vue'),
        meta: { title: '工作台' },
      },
      {
        path: 'leads',
        name: 'Leads',
        component: () => import('@/views/leads/index.vue'),
        meta: { title: '线索管理' },
      },
      {
        path: 'ai-leads',
        name: 'AiLeads',
        component: () => import('@/views/ai-leads/index.vue'),
        meta: { title: 'AI线索管理' },
      },
      {
        path: 'feedbacks',
        name: 'Feedbacks',
        component: () => import('@/views/feedbacks/index.vue'),
        meta: { title: '投诉建议' },
      },
      {
        path: 'schools',
        name: 'Schools',
        component: () => import('@/views/schools/index.vue'),
        meta: { title: '机构管理' },
      },
      {
        path: 'courses',
        name: 'Courses',
        component: () => import('@/views/courses/index.vue'),
        meta: { title: '课程管理' },
      },
      {
        path: 'articles',
        name: 'Articles',
        component: () => import('@/views/articles/index.vue'),
        meta: { title: '内容管理' },
      },
      {
        path: 'articles/edit',
        name: 'ArticleEdit',
        component: () => import('@/views/articles/edit.vue'),
        meta: { title: '编辑文章' },
      },
      {
        path: 'banners',
        name: 'Banners',
        component: () => import('@/views/banners/index.vue'),
        meta: { title: '轮播图管理' },
      },
      {
        path: 'hot-topics',
        name: 'HotTopics',
        component: () => import('@/views/hot-topics/index.vue'),
        meta: { title: '首页热门' },
      },
      {
        path: 'stats',
        name: 'Stats',
        component: () => import('@/views/stats/index.vue'),
        meta: { title: '数据统计' },
      },
      {
        path: 'dicts',
        name: 'Dicts',
        component: () => import('@/views/dicts/index.vue'),
        meta: { title: '参数配置' },
      },
      {
        path: 'agent',
        name: 'Agent',
        component: () => import('@/views/agent/index.vue'),
        meta: { title: '智能体配置' },
      },
      {
        path: 'profile',
        name: 'Profile',
        component: () => import('@/views/profile/index.vue'),
        meta: { title: '账号设置' },
      },
    ],
  },
  {
    path: '/:pathMatch(.*)*',
    redirect: '/admin/dashboard',
  },
]

const router = createRouter({
  history: createWebHistory(),
  routes,
})

router.beforeEach((to) => {
  const auth = useAuthStore()
  if (!to.meta.public && !auth.isLoggedIn) {
    return { path: '/admin/login', query: { redirect: to.fullPath } }
  }
  if (to.path === '/admin/login' && auth.isLoggedIn) {
    return { path: '/admin/dashboard' }
  }
  return true
})

export default router
