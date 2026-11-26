<script setup>
import { reactive, ref } from 'vue'
import { useRoute, useRouter } from 'vue-router'
import { ElMessage } from 'element-plus'
import { useAuthStore } from '@/stores/auth'

const router = useRouter()
const route = useRoute()
const authStore = useAuthStore()

const loading = ref(false)
const formRef = ref()
const form = reactive({
  username: '',
  password: '',
})

const rules = {
  username: [{ required: true, message: '请输入用户名', trigger: 'blur' }],
  password: [{ required: true, message: '请输入密码', trigger: 'blur' }],
}

async function handleLogin() {
  await formRef.value.validate()
  loading.value = true
  try {
    await authStore.login(form)
    ElMessage.success('登录成功')
    const redirect = route.query.redirect || '/admin/dashboard'
    router.replace(String(redirect))
  } finally {
    loading.value = false
  }
}
</script>

<template>
  <div
    class="flex min-h-screen items-center justify-center px-4"
    style="background: linear-gradient(145deg, #1b3a5c 0%, #16304c 45%, #0f2740 100%)"
  >
    <div class="w-full max-w-[400px] rounded-[14px] bg-white p-8 shadow-lg">
      <div class="mb-8 text-center">
        <img src="/logo.png" alt="优进好课" class="mx-auto mb-3 h-20 w-auto object-contain" />
        <h1 class="text-lg font-semibold text-[var(--title-black)]">后台管理系统</h1>
        <p class="mt-2 text-sm text-[var(--muted-gray)]">请使用管理员账号登录</p>
      </div>

      <el-form ref="formRef" :model="form" :rules="rules" size="large" @submit.prevent>
        <el-form-item prop="username">
          <el-input v-model="form.username" placeholder="用户名" clearable />
        </el-form-item>
        <el-form-item prop="password">
          <el-input
            v-model="form.password"
            type="password"
            placeholder="密码"
            show-password
            @keyup.enter="handleLogin"
          />
        </el-form-item>
        <el-button
          type="primary"
          class="mt-2 w-full"
          :loading="loading"
          @click="handleLogin"
        >
          登录
        </el-button>
      </el-form>
    </div>
  </div>
</template>
