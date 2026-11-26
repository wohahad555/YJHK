<script setup>
import { onMounted, reactive, ref } from 'vue'
import { ElMessage } from 'element-plus'
import { getAgentSettings, updateAgentSettings } from '@/api/agent'

const loading = ref(false)
const saving = ref(false)
const arkConfigured = ref(false)

const form = reactive({
  enabled: true,
  welcomeMessage: '',
  systemPrompt: '',
  temperature: 0.7,
  maxTokens: 1024,
})

async function loadSettings() {
  loading.value = true
  try {
    const data = await getAgentSettings()
    form.enabled = Boolean(data?.enabled)
    form.welcomeMessage = data?.welcomeMessage || ''
    form.systemPrompt = data?.systemPrompt || ''
    form.temperature = Number(data?.temperature ?? 0.7)
    form.maxTokens = Number(data?.maxTokens ?? 1024)
    arkConfigured.value = Boolean(data?.arkConfigured)
  } finally {
    loading.value = false
  }
}

async function handleSubmit() {
  if (!form.welcomeMessage.trim()) {
    ElMessage.warning('请填写欢迎语')
    return
  }
  if (!form.systemPrompt.trim()) {
    ElMessage.warning('请填写系统提示词（智能体提前输入）')
    return
  }
  saving.value = true
  try {
    const data = await updateAgentSettings({
      enabled: form.enabled,
      welcomeMessage: form.welcomeMessage.trim(),
      systemPrompt: form.systemPrompt.trim(),
      temperature: Number(form.temperature),
      maxTokens: Number(form.maxTokens),
    })
    form.enabled = Boolean(data?.enabled)
    form.welcomeMessage = data?.welcomeMessage || form.welcomeMessage
    form.systemPrompt = data?.systemPrompt || form.systemPrompt
    form.temperature = Number(data?.temperature ?? form.temperature)
    form.maxTokens = Number(data?.maxTokens ?? form.maxTokens)
    arkConfigured.value = Boolean(data?.arkConfigured)
    ElMessage.success('已保存')
  } finally {
    saving.value = false
  }
}

onMounted(loadSettings)
</script>

<template>
  <div v-loading="loading">
    <h1 class="page-title mb-1">智能体配置</h1>
    <p class="mb-5 text-sm text-slate-500">
      配置前台「在线咨询」弹框的欢迎语与系统提示词（保存后新会话立即生效，进行中会话不中断）。对话中只收集信息；访客点「结束对话」、闲置约 3 分钟或关闭弹窗/离开页面时归档入库并推送企微（同会话仅一次）。密钥在服务器
      <code class="rounded bg-slate-100 px-1">jyhd/.env</code>
      配置
      <code class="rounded bg-slate-100 px-1">ARK_API_KEY</code>
      、
      <code class="rounded bg-slate-100 px-1">ARK_MODEL_ID</code>
      。
    </p>

    <el-alert
      class="mb-5 max-w-3xl"
      :title="arkConfigured ? '火山方舟密钥已配置' : '尚未配置火山方舟密钥，对话接口暂不可用'"
      :type="arkConfigured ? 'success' : 'warning'"
      show-icon
      :closable="false"
    />

    <div class="card-panel max-w-3xl">
      <el-form label-width="120px" label-position="top" @submit.prevent>
        <el-form-item label="启用智能咨询">
          <el-switch v-model="form.enabled" />
        </el-form-item>

        <el-form-item label="欢迎语（用户打开弹框时展示）">
          <el-input
            v-model="form.welcomeMessage"
            type="textarea"
            :rows="3"
            maxlength="2000"
            show-word-limit
            placeholder="例如：您好！我是优进好课智能顾问…"
          />
        </el-form-item>

        <el-form-item label="系统提示词 / 智能体提前输入">
          <el-input
            v-model="form.systemPrompt"
            type="textarea"
            :rows="10"
            maxlength="8000"
            show-word-limit
            placeholder="定义顾问人设、回答边界、引导话术等"
          />
        </el-form-item>

        <div class="grid grid-cols-1 gap-4 sm:grid-cols-2">
          <el-form-item label="温度 temperature（0–2）">
            <el-input-number
              v-model="form.temperature"
              :min="0"
              :max="2"
              :step="0.1"
              :precision="2"
              controls-position="right"
              class="!w-full"
            />
          </el-form-item>
          <el-form-item label="最大生成 tokens">
            <el-input-number
              v-model="form.maxTokens"
              :min="64"
              :max="4096"
              :step="64"
              controls-position="right"
              class="!w-full"
            />
          </el-form-item>
        </div>

        <el-form-item>
          <el-button type="primary" :loading="saving" @click="handleSubmit">
            保存配置
          </el-button>
          <el-button :disabled="saving" @click="loadSettings">
            重新加载
          </el-button>
        </el-form-item>
      </el-form>
    </div>
  </div>
</template>
