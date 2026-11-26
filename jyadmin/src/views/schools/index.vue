<script setup>
import { computed, onMounted, reactive, ref } from 'vue'
import { ElMessage, ElMessageBox } from 'element-plus'
import SearchBar from '@/components/SearchBar.vue'
import DataTable from '@/components/DataTable.vue'
import FormModal from '@/components/FormModal.vue'
import StatusTag from '@/components/StatusTag.vue'
import {
  createSchool,
  deleteSchool,
  getSchools,
  updateSchool,
} from '@/api/schools'
import { formatDateTime } from '@/utils/format'
import { useDictOptions } from '@/composables/useDictOptions'

const { options, loadDictOptions, withAll } = useDictOptions()

const loading = ref(false)
const saving = ref(false)
const list = ref([])
const total = ref(0)
const page = ref(1)
const pageSize = ref(12)
const modalVisible = ref(false)
const editingId = ref(null)

const query = reactive({
  keyword: '',
  category: '',
})

const form = reactive({})

const searchFields = computed(() => [
  {
    prop: 'keyword',
    label: '机构名称',
    type: 'input',
    placeholder: '搜索机构名称',
  },
  {
    prop: 'category',
    label: '机构类型',
    type: 'select',
    options: withAll(options.school_category),
  },
])

const columns = [
  { prop: 'name', label: '机构名称', minWidth: 160 },
  { prop: 'category', label: '机构类型', minWidth: 130 },
  { prop: 'contactName', label: '联系人', minWidth: 100 },
  { prop: 'phone', label: '电话', minWidth: 130 },
  { prop: 'courseCount', label: '在招课程数', width: 110 },
  { prop: 'verified', label: '状态', width: 110, slot: 'verified' },
  { prop: 'createdAt', label: '创建时间', minWidth: 160, slot: 'time' },
  { label: '操作', width: 150, fixed: 'right', slot: 'actions' },
]

const formFields = computed(() => [
  { prop: 'name', label: '机构名称', type: 'input', required: true },
  { prop: 'logo', label: '机构 Logo', type: 'upload', folder: 'schools' },
  {
    prop: 'category',
    label: '机构类型',
    type: 'select',
    options: options.school_category,
  },
  {
    prop: 'region',
    label: '地区',
    type: 'select',
    options: options.region,
  },
  { prop: 'mainTags', label: '主营方向', type: 'tags', options: options.school_tag, placeholder: '可选择常用标签，也可手动输入' },
  { prop: 'description', label: '列表短描述', type: 'textarea', rows: 2, placeholder: '用于机构卡片展示' },
  { prop: 'intro', label: '机构简介', type: 'richtext', folder: 'schools', height: 260 },
  { prop: 'seoTitle', label: 'SEO 标题', type: 'input', section: 'seo', maxlength: 60, placeholder: '留空将自动使用：内容标题-优进好课' },
  { prop: 'seoDescription', label: 'SEO 描述', type: 'textarea', section: 'seo', rows: 3, maxlength: 160, placeholder: '留空将自动截取内容摘要' },
  { prop: 'seoKeywords', label: 'SEO 关键词', type: 'input', section: 'seo', maxlength: 500, placeholder: '留空将自动生成，多个关键词用逗号分隔' },
  { prop: 'certs', label: '机构资质', type: 'tags', placeholder: '如：营业执照、办学许可证' },
  { prop: 'contactName', label: '联系人', type: 'input' },
  { prop: 'phone', label: '电话', type: 'input' },
  { prop: 'email', label: '邮箱', type: 'input' },
  { prop: 'address', label: '详细地址', type: 'input' },
  { prop: 'businessHours', label: '营业时间', type: 'input' },
  { prop: 'foundedYear', label: '成立年份', type: 'number', min: 1900 },
  { prop: 'studentCount', label: '累计学员数', type: 'number' },
  { prop: 'verified', label: '是否认证', type: 'switch' },
])

function applyQuery(formVal) {
  Object.assign(query, formVal)
  page.value = 1
  fetchList()
}

async function fetchList() {
  loading.value = true
  try {
    const params = {
      page: page.value,
      pageSize: pageSize.value,
    }
    if (query.keyword) params.keyword = query.keyword
    if (query.category) params.category = query.category
    const data = await getSchools(params)
    list.value = data?.list || []
    total.value = data?.total || 0
  } finally {
    loading.value = false
  }
}

function emptyForm() {
  return {
    name: '',
    logo: '',
    category: '',
    region: '',
    mainTags: [],
    description: '',
    intro: '',
    seoTitle: '',
    seoDescription: '',
    seoKeywords: '',
    certs: ['营业执照', '办学许可证'],
    contactName: '',
    phone: '',
    email: '',
    address: '',
    businessHours: '',
    foundedYear: new Date().getFullYear(),
    studentCount: 0,
    verified: false,
  }
}

function openCreate() {
  editingId.value = null
  Object.keys(form).forEach((key) => delete form[key])
  Object.assign(form, emptyForm())
  modalVisible.value = true
}

function openEdit(row) {
  editingId.value = row.id
  Object.assign(form, {
    ...emptyForm(),
    name: row.name,
    logo: row.logo || '',
    category: row.category || '',
    region: row.region || '',
    mainTags: row.mainTags ? String(row.mainTags).split(',').filter(Boolean) : [],
    description: row.description || '',
    intro: row.intro || row.description || '',
    seoTitle: row.seoTitle || '',
    seoDescription: row.seoDescription || '',
    seoKeywords: row.seoKeywords || '',
    certs: Array.isArray(row.certs) ? row.certs : ['营业执照', '办学许可证'],
    contactName: row.contactName || '',
    phone: row.phone || '',
    email: row.email || '',
    address: row.address || '',
    businessHours: row.businessHours || '',
    foundedYear: row.foundedYear || new Date().getFullYear(),
    studentCount: row.studentCount || 0,
    verified: Number(row.verified) === 1,
  })
  modalVisible.value = true
}

async function handleSubmit(payload) {
  saving.value = true
  try {
    const data = {
      ...payload,
      mainTags: Array.isArray(payload.mainTags)
        ? payload.mainTags.join(',')
        : payload.mainTags,
      certs: Array.isArray(payload.certs)
        ? payload.certs.filter(Boolean)
        : [],
      seoTitle: String(payload.seoTitle ?? '').trim(),
      seoDescription: String(payload.seoDescription ?? '').trim(),
      seoKeywords: String(payload.seoKeywords ?? '').trim(),
      verified: payload.verified ? 1 : 0,
    }
    if (editingId.value) {
      await updateSchool(editingId.value, data)
      ElMessage.success('机构已更新')
    } else {
      await createSchool(data)
      ElMessage.success('机构已创建')
    }
    modalVisible.value = false
    fetchList()
  } finally {
    saving.value = false
  }
}

async function handleDelete(row) {
  await ElMessageBox.confirm(`确认删除机构「${row.name}」吗？`, '提示', {
    type: 'warning',
  })
  await deleteSchool(row.id)
  ElMessage.success('已删除')
  fetchList()
}

onMounted(async () => {
  await loadDictOptions()
  await fetchList()
})
</script>

<template>
  <div>
    <h1 class="page-title">机构管理</h1>
    <div class="card-panel">
      <SearchBar
        v-model="query"
        :fields="searchFields"
        @search="applyQuery"
        @reset="applyQuery"
      >
        <template #actions>
          <el-button type="primary" @click="openCreate">新增机构</el-button>
        </template>
      </SearchBar>

      <DataTable
        v-model:page="page"
        v-model:page-size="pageSize"
        :columns="columns"
        :data="list"
        :loading="loading"
        :total="total"
        @change="fetchList"
      >
        <template #verified="{ row }">
          <StatusTag :status="row.verified" type="school" />
        </template>
        <template #time="{ row }">{{ formatDateTime(row.createdAt) }}</template>
        <template #actions="{ row }">
          <el-button link type="primary" @click="openEdit(row)">编辑</el-button>
          <el-button link type="danger" @click="handleDelete(row)">删除</el-button>
        </template>
      </DataTable>
    </div>

    <FormModal
      v-model:visible="modalVisible"
      v-model="form"
      :title="editingId ? '编辑机构' : '新增机构'"
      :fields="formFields"
      :loading="saving"
      width="760px"
      @submit="handleSubmit"
    />
  </div>
</template>
