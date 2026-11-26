<script setup>
import { computed } from 'vue'
import { useRoute, useRouter } from 'vue-router'
import {
  Odometer,
  User,
  OfficeBuilding,
  Reading,
  Document,
  Picture,
  DataAnalysis,
  CollectionTag,
  ChatDotRound,
  ChatLineRound,
  MagicStick,
  Star,
  Setting,
} from '@element-plus/icons-vue'
import { useAppStore } from '@/stores/app'

const route = useRoute()
const router = useRouter()
const appStore = useAppStore()

const menus = [
  { path: '/admin/dashboard', title: '工作台', icon: Odometer },
  { path: '/admin/leads', title: '线索管理', icon: User },
  { path: '/admin/ai-leads', title: 'AI线索管理', icon: ChatLineRound },
  { path: '/admin/feedbacks', title: '投诉建议', icon: ChatDotRound },
  { path: '/admin/schools', title: '机构管理', icon: OfficeBuilding },
  { path: '/admin/courses', title: '课程管理', icon: Reading },
  { path: '/admin/articles', title: '内容管理', icon: Document },
  { path: '/admin/banners', title: '轮播图管理', icon: Picture },
  { path: '/admin/hot-topics', title: '首页热门', icon: Star },
  { path: '/admin/stats', title: '数据统计', icon: DataAnalysis },
  { path: '/admin/dicts', title: '参数配置', icon: CollectionTag },
  { path: '/admin/agent', title: '智能体配置', icon: MagicStick },
  { path: '/admin/profile', title: '账号设置', icon: Setting },
]

const activeMenu = computed(() => {
  if (route.path.startsWith('/admin/articles')) return '/admin/articles'
  return route.path
})

const width = computed(() => (appStore.sidebarCollapsed ? '64px' : '220px'))

function handleSelect(path) {
  router.push(path)
}
</script>

<template>
  <aside
    class="fixed left-0 top-0 z-20 h-screen overflow-hidden text-white transition-all duration-200"
    :style="{ width, background: 'var(--brand-blue)' }"
  >
    <div class="flex h-14 items-center justify-center border-b border-white/10 px-3">
      <img
        v-if="appStore.sidebarCollapsed"
        src="/logo-icon.png"
        alt="优进好课"
        class="h-9 w-9 rounded-lg bg-white object-contain p-0.5"
      />
      <img
        v-else
        src="/logo.png"
        alt="优进好课"
        class="h-11 w-auto max-w-[168px] rounded-md bg-white object-contain px-1"
      />
    </div>

    <el-menu
      :default-active="activeMenu"
      :collapse="appStore.sidebarCollapsed"
      background-color="transparent"
      text-color="rgba(255,255,255,0.78)"
      active-text-color="#ffffff"
      class="admin-sidebar-menu border-0 pt-2"
      @select="handleSelect"
    >
      <el-menu-item v-for="item in menus" :key="item.path" :index="item.path">
        <el-icon><component :is="item.icon" /></el-icon>
        <template #title>{{ item.title }}</template>
      </el-menu-item>
    </el-menu>
  </aside>
</template>

<style scoped>
.admin-sidebar-menu :deep(.el-menu-item.is-active) {
  background: rgba(255, 255, 255, 0.12) !important;
}

.admin-sidebar-menu :deep(.el-menu-item:hover) {
  background: rgba(255, 255, 255, 0.08) !important;
}
</style>
