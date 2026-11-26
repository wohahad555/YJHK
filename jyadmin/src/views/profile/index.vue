<script setup>
import { onMounted, reactive, ref } from 'vue'
import { ElMessage } from 'element-plus'
import { changePassword, getProfile } from '@/api/auth'
import { useAuthStore } from '@/stores/auth'

const authStore = useAuthStore()
const loading = ref(false)
const saving = ref(false)
const formRef = ref()
const profile = reactive({
  id: '',
  username: '',
})

const form = reactive({
  oldPassword: '',
  newPassword: '',
  confirmPassword: '',
})

const rules = {
  oldPassword: [{ required: true, message: '请输入原密码', trigger: 'blur' }],
  newPassword: [
    { required: true, message: '请输入新密码', trigger: 'blur' },
    { min: 6, message: '新密码至少 6 位', trigger: 'blur' },
  ],
  confirmPassword: [
    { required: true, message: '请再次输入新密码', trigger: 'blur' },
    {
      validator: (_rule, value, callback) => {
        if (value !== form.newPassword) {
          callback(new Error('两次输入的密码不一致'))
        } else {
          callback()
        }
      },
      trigger: 'blur',
    },
  ],
}

async function loadProfile() {
  loading.value = true
  try {
    const data = await getProfile()
    profile.id = data.id
    profile.username = data.username
  } finally {
    loading.value = false
  }
}

async function handleSubmit() {
  await formRef.value.validate()
  saving.value = true
  try {
    await changePassword({
      oldPassword: form.oldPassword,
      newPassword: form.newPassword,
    })
    ElMessage.success('密码已更新，请使用新密码重新登录')
    form.oldPassword = ''
    form.newPassword = ''
    form.confirmPassword = ''
    authStore.logout()
    window.location.href = '/admin/login'
  } finally {
    saving.value = false
  }
}

onMounted(loadProfile)
</script>

<template>
  <div v-loading="loading">
    <h1 class="page-title">账号设置</h1>
    <div class="grid max-w-3xl grid-cols-1 gap-5">
      <div class="card-panel">
        <div class="mb-4 text-lg font-semibold text-[var(--title-black)]">当前账号</div>
        <el-descriptions :column="1" border>
          <el-descriptions-item label="用户名">{{ profile.username || authStore.username }}</el-descriptions-item>
          <el-descriptions-item label="账号 ID">{{ profile.id || '-' }}</el-descriptions-item>
        </el-descriptions>
      </div>

      <div class="card-panel">
        <div class="mb-4 text-lg font-semibold text-[var(--title-black)]">修改密码</div>
        <el-form
          ref="formRef"
          :model="form"
          :rules="rules"
          label-width="100px"
          class="max-w-md"
        >
          <el-form-item label="原密码" prop="oldPassword">
            <el-input v-model="form.oldPassword" type="password" show-password />
          </el-form-item>
          <el-form-item label="新密码" prop="newPassword">
            <el-input v-model="form.newPassword" type="password" show-password />
          </el-form-item>
          <el-form-item label="确认密码" prop="confirmPassword">
            <el-input v-model="form.confirmPassword" type="password" show-password />
          </el-form-item>
          <el-form-item>
            <el-button type="primary" :loading="saving" @click="handleSubmit">保存密码</el-button>
          </el-form-item>
        </el-form>
      </div>
    </div>
  </div>
</template>
