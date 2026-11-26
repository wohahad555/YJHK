<script setup>
import { onMounted, reactive, ref } from 'vue'
import { ElMessage, ElMessageBox } from 'element-plus'
import FormModal from '@/components/FormModal.vue'
import StatusTag from '@/components/StatusTag.vue'
import {
  createBanner,
  deleteBanner,
  getBanners,
  updateBanner,
} from '@/api/banners'

const loading = ref(false)
const saving = ref(false)
const list = ref([])
const modalVisible = ref(false)
const editingId = ref(null)
const form = reactive({})

const formFields = [
  { prop: 'title', label: '标题', type: 'input', required: true, placeholder: '后台识别用，也作图片说明' },
  { prop: 'image', label: '背景图', type: 'upload', folder: 'banners', required: true, tip: '建议尺寸 1200×675（16:9）' },
  { prop: 'sort', label: '排序', type: 'number' },
  { prop: 'enabled', label: '是否启用', type: 'switch' },
]

async function fetchList() {
  loading.value = true
  try {
    const data = await getBanners()
    list.value = data.sort((a, b) => (a.sort || 0) - (b.sort || 0))
  } finally {
    loading.value = false
  }
}

function openCreate() {
  editingId.value = null
  Object.keys(form).forEach((key) => delete form[key])
  Object.assign(form, {
    title: '',
    image: '',
    sort: 0,
    enabled: true,
  })
  modalVisible.value = true
}

function openEdit(row) {
  editingId.value = row.id
  Object.assign(form, {
    title: row.title || '',
    image: row.image || '',
    sort: row.sort || 0,
    enabled: Number(row.enabled) === 1,
  })
  modalVisible.value = true
}

async function handleSubmit(payload) {
  saving.value = true
  try {
    const data = {
      title: payload.title,
      image: payload.image,
      sort: payload.sort ?? 0,
      enabled: payload.enabled ? 1 : 0,
    }
    if (editingId.value) {
      await updateBanner(editingId.value, data)
      ElMessage.success('轮播图已更新')
    } else {
      await createBanner(data)
      ElMessage.success('轮播图已创建')
    }
    modalVisible.value = false
    fetchList()
  } finally {
    saving.value = false
  }
}

async function toggleEnabled(row, value) {
  await updateBanner(row.id, { enabled: value ? 1 : 0 })
  ElMessage.success(value ? '已启用' : '已停用')
  fetchList()
}

async function handleDelete(row) {
  await ElMessageBox.confirm(`确认删除轮播图「${row.title}」吗？`, '提示', {
    type: 'warning',
  })
  await deleteBanner(row.id)
  ElMessage.success('已删除')
  fetchList()
}

onMounted(fetchList)
</script>

<template>
  <div>
    <div class="mb-5 flex items-center justify-between">
      <h1 class="page-title mb-0">轮播图管理</h1>
      <el-button type="primary" @click="openCreate">新增轮播图</el-button>
    </div>

    <div v-loading="loading" class="grid grid-cols-1 gap-5 md:grid-cols-2 xl:grid-cols-3">
      <div
        v-for="item in list"
        :key="item.id"
        class="card-panel overflow-hidden !p-0"
      >
        <div class="h-40 bg-slate-100 flex items-center justify-center">
          <img
            v-if="item.image"
            :src="item.image"
            :alt="item.title"
            class="h-full w-full object-cover"
          />
          <span v-else class="text-sm text-[var(--muted-gray)]">暂无图片，请编辑上传</span>
        </div>
        <div class="space-y-3 p-4">
          <div class="flex items-start justify-between gap-3">
            <div class="font-semibold text-[var(--title-black)]">{{ item.title }}</div>
            <StatusTag :status="item.enabled" type="banner" />
          </div>
          <div class="flex items-center justify-between text-sm text-[var(--muted-gray)]">
            <span>排序：{{ item.sort || 0 }}</span>
            <el-switch
              :model-value="Number(item.enabled) === 1"
              @change="(val) => toggleEnabled(item, val)"
            />
          </div>
          <div class="flex gap-2">
            <el-button @click="openEdit(item)">编辑</el-button>
            <el-button type="danger" plain @click="handleDelete(item)">删除</el-button>
          </div>
        </div>
      </div>
    </div>

    <el-empty v-if="!loading && !list.length" description="暂无轮播图" />

    <FormModal
      v-model:visible="modalVisible"
      v-model="form"
      :title="editingId ? '编辑轮播图' : '新增轮播图'"
      :fields="formFields"
      :loading="saving"
      @submit="handleSubmit"
    />
  </div>
</template>
