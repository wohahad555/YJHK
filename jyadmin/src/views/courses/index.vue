<script setup>
import { computed, onMounted, reactive, ref } from 'vue'
import { ElMessage, ElMessageBox } from 'element-plus'
import SearchBar from '@/components/SearchBar.vue'
import DataTable from '@/components/DataTable.vue'
import FormModal from '@/components/FormModal.vue'
import StatusTag from '@/components/StatusTag.vue'
import {
  createCourse,
  deleteCourse,
  getCourseSettings,
  getCourses,
  updateCourse,
  updateCourseSettings,
} from '@/api/courses'
import { getSchools } from '@/api/schools'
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
const schoolOptions = ref([])
const requireSchool = ref(false)
const settingSaving = ref(false)

const query = reactive({
  keyword: '',
  category: '',
  schoolId: '',
  mode: '',
  region: '',
  status: '',
})

const form = reactive({})

const searchFields = computed(() => [
  {
    prop: 'keyword',
    label: '课程标题',
    type: 'input',
    placeholder: '搜索课程标题',
  },
  {
    prop: 'schoolId',
    label: '所属机构',
    type: 'select',
    options: [{ label: '全部', value: '' }, ...schoolOptions.value],
  },
  {
    prop: 'category',
    label: '课程类型',
    type: 'select',
    options: withAll(options.course_category),
  },
  {
    prop: 'region',
    label: '地区',
    type: 'select',
    options: withAll(options.region),
  },
  {
    prop: 'mode',
    label: '上课形式',
    type: 'select',
    options: withAll(options.course_mode),
  },
  {
    prop: 'status',
    label: '状态',
    type: 'select',
    options: [
      { label: '全部', value: '' },
      { label: '已上架', value: 1 },
      { label: '已下架', value: 0 },
    ],
  },
])

const formFields = computed(() => [
  { prop: 'title', label: '课程标题', type: 'input', required: true },
  {
    prop: 'schoolId',
    label: '所属机构',
    type: 'select',
    required: requireSchool.value,
    placeholder: requireSchool.value ? '请选择机构' : '可不选，课程仍会展示在首页',
    options: schoolOptions.value,
  },
  {
    prop: 'category',
    label: '课程类型',
    type: 'select',
    options: options.course_category,
  },
  {
    prop: 'region',
    label: '地区',
    type: 'select',
    options: options.region,
  },
  {
    prop: 'mode',
    label: '上课形式',
    type: 'select',
    options: options.course_mode,
  },
  { prop: 'cover', label: '封面图', type: 'upload', folder: 'courses' },
  { prop: 'badge', label: '角标文案', type: 'input', placeholder: '如：热招中' },
  { prop: 'deadlineText', label: '截止文案', type: 'input', placeholder: '如：距截止还有 18 天' },
  { prop: 'tags', label: '课程标签', type: 'tags', placeholder: '输入后回车添加，如：成考' },
  { prop: 'summary', label: '课程摘要', type: 'textarea', rows: 2, placeholder: '详情页顶部短介绍' },
  { prop: 'seoTitle', label: 'SEO 标题', type: 'input', section: 'seo', maxlength: 60, placeholder: '留空将自动使用：内容标题-优进好课' },
  { prop: 'seoDescription', label: 'SEO 描述', type: 'textarea', section: 'seo', rows: 3, maxlength: 160, placeholder: '留空将自动截取内容摘要' },
  { prop: 'seoKeywords', label: 'SEO 关键词', type: 'input', section: 'seo', maxlength: 500, placeholder: '留空将自动生成，多个关键词用逗号分隔' },
  { prop: 'features', label: '课程卖点', type: 'tags', placeholder: '如：学信网可查' },
  { prop: 'description', label: '课程详情', type: 'richtext', folder: 'courses', height: 220 },
  { prop: 'targetAudience', label: '适合人群', type: 'textarea', rows: 3, placeholder: '每行一条' },
  { prop: 'syllabus', label: '课程大纲', type: 'outline-list' },
  { prop: 'teachers', label: '师资介绍', type: 'teacher-list' },
  { prop: 'students', label: '已报名人数', type: 'number' },
  { prop: 'status', label: '上架', type: 'switch' },
])

const columns = [
  { prop: 'title', label: '课程标题', minWidth: 180 },
  { prop: 'schoolName', label: '所属机构', minWidth: 140, slot: 'school' },
  { prop: 'category', label: '课程类型', minWidth: 110 },
  { prop: 'region', label: '地区', minWidth: 100 },
  { prop: 'mode', label: '上课形式', width: 110 },
  { prop: 'status', label: '状态', width: 100, slot: 'status' },
  { prop: 'students', label: '报名人数', width: 100 },
  { prop: 'createdAt', label: '创建时间', minWidth: 160, slot: 'time' },
  { label: '操作', width: 200, fixed: 'right', slot: 'actions' },
]

function applyQuery(formVal) {
  Object.assign(query, formVal)
  page.value = 1
  fetchList()
}

async function loadSchools() {
  const data = await getSchools({ page: 1, pageSize: 50 })
  schoolOptions.value = (data?.list || []).map((item) => ({
    label: item.name,
    value: item.id,
  }))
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
    if (query.mode) params.mode = query.mode
    if (query.region) params.region = query.region
    if (query.schoolId !== '' && query.schoolId !== null && query.schoolId !== undefined) {
      params.schoolId = query.schoolId
    }
    if (query.status !== '' && query.status !== null && query.status !== undefined) {
      params.status = query.status
    }
    const data = await getCourses(params)
    list.value = data?.list || []
    total.value = data?.total || 0
  } finally {
    loading.value = false
  }
}

function openCreate() {
  editingId.value = null
  Object.keys(form).forEach((key) => delete form[key])
  Object.assign(form, {
    title: '',
    schoolId: '',
    category: '',
    region: '',
    mode: options.course_mode?.[0]?.value || '线下面授',
    cover: '',
    badge: '',
    deadlineText: '',
    tags: [],
    summary: '',
    seoTitle: '',
    seoDescription: '',
    seoKeywords: '',
    features: [],
    description: '',
    targetAudience: '',
    syllabus: [{ title: '', content: '' }],
    teachers: [{ name: '', subject: '', bio: '' }],
    students: 0,
    status: true,
  })
  modalVisible.value = true
}

function openEdit(row) {
  editingId.value = row.id
  Object.assign(form, {
    title: row.title,
    schoolId: row.schoolId,
    category: row.category || '',
    region: row.region || '',
    mode: row.mode || '',
    cover: row.cover || '',
    badge: row.badge || '',
    deadlineText: row.deadlineText || '',
    tags: row.tags ? String(row.tags).split(',').filter(Boolean) : [],
    summary: row.summary || '',
    seoTitle: row.seoTitle || '',
    seoDescription: row.seoDescription || '',
    seoKeywords: row.seoKeywords || '',
    features: Array.isArray(row.features) ? row.features : [],
    description: row.description || '',
    targetAudience: row.targetAudience || '',
    syllabus: normalizeOutline(row.syllabus),
    teachers: normalizeTeachers(row.teachers),
    students: row.students || 0,
    status: Number(row.status) !== 0,
  })
  modalVisible.value = true
}

function normalizeOutline(raw) {
  if (!Array.isArray(raw) || !raw.length) return [{ title: '', content: '' }]
  return raw.map((item) =>
    typeof item === 'string'
      ? { title: item, content: '' }
      : { title: item?.title || '', content: item?.content || '' },
  )
}

function normalizeTeachers(raw) {
  if (!Array.isArray(raw) || !raw.length) return [{ name: '', subject: '', bio: '' }]
  return raw.map((item) =>
    typeof item === 'string'
      ? { name: item, subject: '', bio: '' }
      : {
          name: item?.name || '',
          subject: item?.subject || '',
          bio: item?.bio || '',
        },
  )
}

async function handleSubmit(payload) {
  saving.value = true
  try {
    const data = {
      ...payload,
      schoolId: payload.schoolId ? Number(payload.schoolId) : null,
      tags: Array.isArray(payload.tags) ? payload.tags.filter(Boolean).join(',') : payload.tags,
      features: Array.isArray(payload.features) ? payload.features.filter(Boolean) : [],
      syllabus: (payload.syllabus || []).filter((item) => item?.title),
      teachers: (payload.teachers || []).filter((item) => item?.name),
      seoTitle: String(payload.seoTitle ?? '').trim(),
      seoDescription: String(payload.seoDescription ?? '').trim(),
      seoKeywords: String(payload.seoKeywords ?? '').trim(),
      status: payload.status ? 1 : 0,
    }
    if (editingId.value) {
      await updateCourse(editingId.value, data)
      ElMessage.success('课程已更新')
    } else {
      await createCourse(data)
      ElMessage.success('课程已创建')
    }
    modalVisible.value = false
    fetchList()
  } finally {
    saving.value = false
  }
}

async function toggleStatus(row) {
  const next = Number(row.status) === 1 ? 0 : 1
  await updateCourse(row.id, { status: next })
  ElMessage.success(next === 1 ? '已上架' : '已下架')
  fetchList()
}

async function handleDelete(row) {
  await ElMessageBox.confirm(`确认删除课程「${row.title}」吗？`, '提示', {
    type: 'warning',
  })
  await deleteCourse(row.id)
  ElMessage.success('已删除')
  fetchList()
}

function schoolName(row) {
  return row.school?.name || schoolOptions.value.find((s) => s.value === row.schoolId)?.label || '-'
}

async function loadSettings() {
  const data = await getCourseSettings()
  requireSchool.value = !!data?.requireSchool
}

async function onRequireSchoolChange(value) {
  settingSaving.value = true
  try {
    await updateCourseSettings({ requireSchool: value })
    ElMessage.success(value ? '已开启：添加课程必须选择机构' : '已关闭：可以不选机构直接添加课程')
  } catch {
    requireSchool.value = !value
  } finally {
    settingSaving.value = false
  }
}

onMounted(async () => {
  await loadDictOptions()
  await Promise.all([loadSchools(), loadSettings()])
  await fetchList()
})
</script>

<template>
  <div>
    <h1 class="page-title">课程管理</h1>
    <div class="card-panel mb-4 flex flex-wrap items-center gap-3">
      <span class="text-sm text-slate-700">是否关联机构</span>
      <el-switch
        v-model="requireSchool"
        :loading="settingSaving"
        @change="onRequireSchoolChange"
      />
      <span class="text-xs text-slate-500">
        打开后，添加课程必须选择机构。关闭后可以不选机构直接上传，课程仍会展示在首页。
      </span>
    </div>
    <div class="card-panel">
      <SearchBar
        v-model="query"
        :fields="searchFields"
        @search="applyQuery"
        @reset="applyQuery"
      >
        <template #actions>
          <el-button type="primary" @click="openCreate">新增课程</el-button>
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
        <template #school="{ row }">{{ schoolName(row) }}</template>
        <template #status="{ row }">
          <StatusTag :status="Number(row.status) === 1 ? '已上架' : '已下架'" type="course" />
        </template>
        <template #time="{ row }">{{ formatDateTime(row.createdAt) }}</template>
        <template #actions="{ row }">
          <el-button link type="primary" @click="openEdit(row)">编辑</el-button>
          <el-button link type="primary" @click="toggleStatus(row)">
            {{ Number(row.status) === 1 ? '下架' : '上架' }}
          </el-button>
          <el-button link type="danger" @click="handleDelete(row)">删除</el-button>
        </template>
      </DataTable>
    </div>

    <FormModal
      v-model:visible="modalVisible"
      v-model="form"
      :title="editingId ? '编辑课程' : '新增课程'"
      :fields="formFields"
      :loading="saving"
      width="760px"
      @submit="handleSubmit"
    />
  </div>
</template>
