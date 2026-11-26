<script setup>
import { onMounted, reactive, ref } from 'vue'
import { ElMessage, ElMessageBox } from 'element-plus'
import FormModal from '@/components/FormModal.vue'
import {
  createHotTopic,
  deleteHotTopic,
  getHotTopics,
  updateHotTopic,
} from '@/api/hotTopics'

const loading = ref(false)
const saving = ref(false)
const list = ref([])
const modalVisible = ref(false)
const editingId = ref(null)
const form = reactive({})

const iconOptions = [
  { label: '火焰 flame', value: 'i-lucide-flame' },
  { label: '日历 calendar', value: 'i-lucide-calendar' },
  { label: '盾牌 shield-check', value: 'i-lucide-shield-check' },
  { label: '书本 book-open', value: 'i-lucide-book-open' },
  { label: '毕业帽 graduation-cap', value: 'i-lucide-graduation-cap' },
  { label: '徽章 badge-check', value: 'i-lucide-badge-check' },
]

const toneOptions = [
  { label: '金色', value: 'gold' },
  { label: '品牌蓝', value: 'brand' },
]

const formFields = [
  { prop: 'title', label: '标题', type: 'input', required: true },
  { prop: 'subtitle', label: '副标题', type: 'input' },
  { prop: 'icon', label: '图标', type: 'select', options: iconOptions },
  { prop: 'tone', label: '色调', type: 'select', options: toneOptions },
  { prop: 'link', label: '跳转链接', type: 'input', placeholder: '如 /courses?category=学历提升' },
  { prop: 'sort', label: '排序', type: 'number' },
  { prop: 'enabled', label: '启用', type: 'switch' },
]

async function fetchList() {
  loading.value = true
  try {
    const data = await getHotTopics()
    list.value = Array.isArray(data) ? data : []
  } finally {
    loading.value = false
  }
}

function openCreate() {
  editingId.value = null
  Object.keys(form).forEach((key) => delete form[key])
  Object.assign(form, {
    title: '',
    subtitle: '',
    icon: 'i-lucide-flame',
    tone: 'brand',
    link: '/courses',
    sort: list.value.length + 1,
    enabled: true,
  })
  modalVisible.value = true
}

function openEdit(row) {
  editingId.value = row.id
  Object.assign(form, {
    title: row.title || '',
    subtitle: row.subtitle || '',
    icon: row.icon || 'i-lucide-flame',
    tone: row.tone || 'brand',
    link: row.link || '/courses',
    sort: row.sort || 0,
    enabled: Number(row.enabled) === 1,
  })
  modalVisible.value = true
}

async function handleSubmit(payload) {
  saving.value = true
  try {
    const data = {
      ...payload,
      enabled: payload.enabled ? 1 : 0,
    }
    if (editingId.value) {
      await updateHotTopic(editingId.value, data)
      ElMessage.success('已更新')
    } else {
      await createHotTopic(data)
      ElMessage.success('已创建')
    }
    modalVisible.value = false
    fetchList()
  } finally {
    saving.value = false
  }
}

async function toggleEnabled(row, value) {
  await updateHotTopic(row.id, { enabled: value ? 1 : 0 })
  ElMessage.success(value ? '已启用' : '已停用')
  fetchList()
}

async function handleDelete(row) {
  await ElMessageBox.confirm(`确认删除「${row.title}」吗？`, '提示', { type: 'warning' })
  await deleteHotTopic(row.id)
  ElMessage.success('已删除')
  fetchList()
}

onMounted(fetchList)
</script>

<template>
  <div>
    <div class="mb-5 flex items-center justify-between">
      <div>
        <h1 class="page-title mb-0">首页热门</h1>
        <p class="mt-1 text-sm text-[var(--muted-gray)]">对应前台首页右侧「热门」四宫格，建议保留 4 条启用项</p>
      </div>
      <el-button type="primary" @click="openCreate">新增主题</el-button>
    </div>

    <div v-loading="loading" class="card-panel overflow-hidden !p-0">
      <el-table :data="list" stripe>
        <el-table-column prop="sort" label="排序" width="80" />
        <el-table-column prop="title" label="标题" min-width="140" />
        <el-table-column prop="subtitle" label="副标题" min-width="180" />
        <el-table-column prop="icon" label="图标" min-width="160" />
        <el-table-column prop="tone" label="色调" width="90" />
        <el-table-column prop="link" label="链接" min-width="180" show-overflow-tooltip />
        <el-table-column label="状态" width="100">
          <template #default="{ row }">
            <el-switch
              :model-value="Number(row.enabled) === 1"
              @change="(val) => toggleEnabled(row, val)"
            />
          </template>
        </el-table-column>
        <el-table-column label="操作" width="160" fixed="right">
          <template #default="{ row }">
            <el-button link type="primary" @click="openEdit(row)">编辑</el-button>
            <el-button link type="danger" @click="handleDelete(row)">删除</el-button>
          </template>
        </el-table-column>
      </el-table>
      <el-empty v-if="!loading && !list.length" description="暂无热门主题" />
    </div>

    <FormModal
      v-model:visible="modalVisible"
      v-model="form"
      :title="editingId ? '编辑热门主题' : '新增热门主题'"
      :fields="formFields"
      :loading="saving"
      @submit="handleSubmit"
    />
  </div>
</template>
