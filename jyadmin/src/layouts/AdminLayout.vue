<script setup>
import { computed } from 'vue'
import { useRoute } from 'vue-router'
import AdminSidebar from '@/components/AdminSidebar.vue'
import AdminHeader from '@/components/AdminHeader.vue'
import { useAppStore } from '@/stores/app'

const route = useRoute()
const appStore = useAppStore()

const contentStyle = computed(() => ({
  marginLeft: appStore.sidebarCollapsed ? '64px' : '220px',
}))
</script>

<template>
  <div class="admin-layout min-h-screen bg-[var(--page-bg)]">
    <AdminSidebar />
    <div class="admin-main transition-all duration-200" :style="contentStyle">
      <AdminHeader :title="route.meta.title || ''" />
      <main class="p-6">
        <router-view />
      </main>
    </div>
  </div>
</template>
