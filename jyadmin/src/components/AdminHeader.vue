<script setup>
import { computed } from 'vue'
import { useRouter } from 'vue-router'
import { Fold, Expand } from '@element-plus/icons-vue'
import { useAppStore } from '@/stores/app'
import { useAuthStore } from '@/stores/auth'

defineProps({
  title: {
    type: String,
    default: '',
  },
})

const router = useRouter()
const appStore = useAppStore()
const authStore = useAuthStore()

const collapseIcon = computed(() =>
  appStore.sidebarCollapsed ? Expand : Fold,
)

function handleLogout() {
  authStore.logout()
  router.push('/admin/login')
}
</script>

<template>
  <header
    class="sticky top-0 z-10 flex h-14 items-center justify-between border-b border-[var(--border-line)] bg-white px-5"
  >
    <div class="flex items-center gap-3">
      <button
        class="inline-flex h-8 w-8 items-center justify-center rounded-lg text-[var(--text-gray)] hover:bg-slate-100"
        type="button"
        @click="appStore.toggleSidebar()"
      >
        <el-icon :size="18"><component :is="collapseIcon" /></el-icon>
      </button>
      <el-breadcrumb separator="/">
        <el-breadcrumb-item :to="{ path: '/admin/dashboard' }">后台</el-breadcrumb-item>
        <el-breadcrumb-item>{{ title }}</el-breadcrumb-item>
      </el-breadcrumb>
    </div>

    <div class="flex items-center gap-3 text-sm">
      <el-button link type="primary" @click="router.push('/admin/profile')">
        {{ authStore.username || '管理员' }}
      </el-button>
      <el-button link type="primary" @click="handleLogout">退出登录</el-button>
    </div>
  </header>
</template>
