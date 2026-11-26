<script setup>
import { onMounted, reactive, ref } from 'vue'
import { ElMessage } from 'element-plus'
import * as XLSX from 'xlsx'
import SearchBar from '@/components/SearchBar.vue'
import DataTable from '@/components/DataTable.vue'
import StatusTag from '@/components/StatusTag.vue'
import { getLeads, updateLeadStatus } from '@/api/leads'
import {
  formatDateTime,
  formatKeyword,
  formatSourceType,
  maskPhone,
} from '@/utils/format'

const loading = ref(false)
const list = ref([])
const total = ref(0)
const page = ref(1)
const pageSize = ref(12)
const drawerVisible = ref(false)
const current = ref(null)
const statusUpdating = ref(false)

const query = reactive({
  status: '',
  phone: '',
  source_type: '',
  dateRange: [],
})

const searchFields = [
  {
    prop: 'status',
    label: '状态',
    type: 'select',
    options: [
      { label: '全部', value: '' },
      { label: '待跟进', value: '待跟进' },
      { label: '已联系', value: '已联系' },
      { label: '已报名', value: '已报名' },
      { label: '已流失', value: '已流失' },
    ],
  },
  {
    prop: 'dateRange',
    label: '时间范围',
    type: 'daterange',
  },
  {
    prop: 'source_type',
    label: '来源类型',
    type: 'select',
    options: [
      { label: '全部', value: '' },
      { label: '课程详情页', value: 'course' },
      { label: '机构详情页', value: 'school' },
      { label: '文章详情页', value: 'article' },
      { label: '列表页', value: 'list' },
      { label: '首页', value: 'home' },
    ],
  },
  {
    prop: 'phone',
    label: '手机号',
    type: 'input',
    placeholder: '输入手机号搜索',
  },
]

const columns = [
  { prop: 'phone', label: '手机号', minWidth: 130, slot: 'phone' },
  { prop: 'course', label: '意向课程', minWidth: 160 },
  { prop: 'sourceTitle', label: '来源页面', minWidth: 160 },
  { prop: 'sourceType', label: '来源类型', minWidth: 120, slot: 'sourceType' },
  { prop: 'searchKeyword', label: '搜索关键词', minWidth: 120, slot: 'keyword' },
  { prop: 'submittedAt', label: '提交时间', minWidth: 160, slot: 'time' },
  { prop: 'status', label: '状态', width: 120, slot: 'status' },
  { label: '操作', width: 100, fixed: 'right', slot: 'actions' },
]

async function fetchList() {
  loading.value = true
  try {
    const params = {
      page: page.value,
      pageSize: pageSize.value,
    }
    if (query.status) params.status = query.status
    if (query.phone) params.phone = query.phone
    if (query.source_type) params.source_type = query.source_type
    if (Array.isArray(query.dateRange) && query.dateRange.length === 2) {
      params.startDate = query.dateRange[0]
      params.endDate = query.dateRange[1]
    }

    const data = await getLeads(params)
    list.value = data?.list || []
    total.value = data?.total || 0
  } finally {
    loading.value = false
  }
}

function handleSearch(form) {
  Object.assign(query, form)
  page.value = 1
  fetchList()
}

function handleReset(form) {
  Object.assign(query, form)
  page.value = 1
  fetchList()
}

function openDetail(row) {
  current.value = { ...row }
  drawerVisible.value = true
}

async function changeStatus(row, status) {
  statusUpdating.value = true
  try {
    await updateLeadStatus(row.id, { status })
    ElMessage.success('状态已更新')
    if (current.value?.id === row.id) current.value.status = status
    await fetchList()
  } finally {
    statusUpdating.value = false
  }
}

function exportExcel() {
  const rows = list.value.map((item) => ({
    手机号: item.phone,
    意向课程: item.course,
    来源页面: item.sourceTitle || item.sourcePage,
    来源类型: formatSourceType(item.sourceType),
    搜索关键词: formatKeyword(item.searchKeyword),
    提交时间: formatDateTime(item.submittedAt),
    状态: item.status,
  }))
  const sheet = XLSX.utils.json_to_sheet(rows)
  const book = XLSX.utils.book_new()
  XLSX.utils.book_append_sheet(book, sheet, '线索')
  XLSX.writeFile(book, `线索导出_${Date.now()}.xlsx`)
}

onMounted(fetchList)
</script>

<template>
  <div>
    <h1 class="page-title">线索管理</h1>
    <div class="card-panel">
      <SearchBar
        v-model="query"
        :fields="searchFields"
        @search="handleSearch"
        @reset="handleReset"
      >
        <template #actions>
          <el-button type="primary" @click="exportExcel">导出当前页</el-button>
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
        <template #phone="{ row }">{{ maskPhone(row.phone) }}</template>
        <template #sourceType="{ row }">{{ formatSourceType(row.sourceType) }}</template>
        <template #keyword="{ row }">{{ formatKeyword(row.searchKeyword) }}</template>
        <template #time="{ row }">{{ formatDateTime(row.submittedAt) }}</template>
        <template #status="{ row }">
          <el-dropdown trigger="click" @command="(cmd) => changeStatus(row, cmd)">
            <span>
              <StatusTag :status="row.status" type="lead" clickable />
            </span>
            <template #dropdown>
              <el-dropdown-menu>
                <el-dropdown-item command="待跟进">待跟进</el-dropdown-item>
                <el-dropdown-item command="已联系">已联系</el-dropdown-item>
                <el-dropdown-item command="已报名">已报名</el-dropdown-item>
                <el-dropdown-item command="已流失">已流失</el-dropdown-item>
              </el-dropdown-menu>
            </template>
          </el-dropdown>
        </template>
        <template #actions="{ row }">
          <el-button link type="primary" @click.stop="openDetail(row)">查看详情</el-button>
        </template>
      </DataTable>
    </div>

    <el-drawer v-model="drawerVisible" title="线索详情" size="420px">
      <template v-if="current">
        <el-descriptions :column="1" border>
          <el-descriptions-item label="手机号">{{ current.phone }}</el-descriptions-item>
          <el-descriptions-item label="意向课程">{{ current.course }}</el-descriptions-item>
          <el-descriptions-item label="来源页面">
            {{ current.sourceTitle || '-' }}
            <div class="text-xs text-[var(--muted-gray)]">{{ current.sourcePage }}</div>
          </el-descriptions-item>
          <el-descriptions-item label="来源类型">
            {{ formatSourceType(current.sourceType) }}
          </el-descriptions-item>
          <el-descriptions-item label="搜索关键词">
            {{ formatKeyword(current.searchKeyword) }}
          </el-descriptions-item>
          <el-descriptions-item label="来源 URL">{{ current.referrer || '-' }}</el-descriptions-item>
          <el-descriptions-item label="提交时间">
            {{ formatDateTime(current.submittedAt) }}
          </el-descriptions-item>
          <el-descriptions-item label="状态">
            <el-select
              :model-value="current.status"
              :disabled="statusUpdating"
              @change="(val) => changeStatus(current, val)"
            >
              <el-option label="待跟进" value="待跟进" />
              <el-option label="已联系" value="已联系" />
              <el-option label="已报名" value="已报名" />
              <el-option label="已流失" value="已流失" />
            </el-select>
          </el-descriptions-item>
        </el-descriptions>
      </template>
    </el-drawer>
  </div>
</template>
