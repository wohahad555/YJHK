<script setup>
import { onMounted, reactive, ref } from 'vue'
import { ElMessage } from 'element-plus'
import * as XLSX from 'xlsx'
import SearchBar from '@/components/SearchBar.vue'
import DataTable from '@/components/DataTable.vue'
import StatusTag from '@/components/StatusTag.vue'
import {
  exportAiLeads,
  getAiLead,
  getAiLeads,
  updateAiLeadStatus,
} from '@/api/aiLeads'
import { formatDateTime, maskPhone } from '@/utils/format'

const loading = ref(false)
const list = ref([])
const total = ref(0)
const page = ref(1)
const pageSize = ref(12)
const drawerVisible = ref(false)
const current = ref(null)
const statusUpdating = ref(false)
const detailLoading = ref(false)

const query = reactive({
  status: '',
  phone: '',
  name: '',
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
      { label: '无效线索', value: '无效线索' },
    ],
  },
  {
    prop: 'dateRange',
    label: '时间范围',
    type: 'daterange',
  },
  {
    prop: 'name',
    label: '姓名',
    type: 'input',
    placeholder: '输入姓名搜索',
  },
  {
    prop: 'phone',
    label: '手机号',
    type: 'input',
    placeholder: '输入手机号搜索',
  },
]

const columns = [
  { prop: 'name', label: '姓名', minWidth: 100 },
  { prop: 'phone', label: '手机号', minWidth: 120, slot: 'phone' },
  { prop: 'wechat', label: '微信号', minWidth: 120 },
  { prop: 'area', label: '地区', minWidth: 100 },
  { prop: 'remark', label: '需求备注', minWidth: 180 },
  { prop: 'channel', label: '来源渠道', minWidth: 140 },
  { prop: 'createTime', label: '创建时间', minWidth: 160, slot: 'time' },
  { prop: 'status', label: '状态', width: 120, slot: 'status' },
  { label: '操作', width: 110, fixed: 'right', slot: 'actions' },
]

function buildParams() {
  const params = {
    page: page.value,
    pageSize: pageSize.value,
  }
  if (query.status) params.status = query.status
  if (query.phone) params.phone = query.phone
  if (query.name) params.name = query.name
  if (Array.isArray(query.dateRange) && query.dateRange.length === 2) {
    params.startDate = query.dateRange[0]
    params.endDate = query.dateRange[1]
  }
  return params
}

async function fetchList() {
  loading.value = true
  try {
    const data = await getAiLeads(buildParams())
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

async function openDetail(row) {
  drawerVisible.value = true
  detailLoading.value = true
  current.value = { ...row, chatHistory: [] }
  try {
    const data = await getAiLead(row.id)
    current.value = data
  } finally {
    detailLoading.value = false
  }
}

async function changeStatus(row, status) {
  statusUpdating.value = true
  try {
    await updateAiLeadStatus(row.id, { status })
    ElMessage.success('状态已更新')
    if (current.value?.id === row.id) current.value.status = status
    await fetchList()
  } finally {
    statusUpdating.value = false
  }
}

async function exportExcel() {
  try {
    const params = { ...buildParams() }
    delete params.page
    delete params.pageSize
    const rows = await exportAiLeads(params)
    const data = (Array.isArray(rows) ? rows : []).map((item) => ({
      姓名: item.name,
      手机号: item.phone,
      微信号: item.wechat,
      地区: item.area,
      需求备注: item.remark,
      来源渠道: item.channel,
      会话ID: item.sessionId || '',
      归档原因: item.archiveReason || '',
      创建时间: formatDateTime(item.createTime),
      状态: item.status,
    }))
    const sheet = XLSX.utils.json_to_sheet(data)
    const book = XLSX.utils.book_new()
    XLSX.utils.book_append_sheet(book, sheet, 'AI线索')
    XLSX.writeFile(book, `AI线索导出_${Date.now()}.xlsx`)
  } catch (e) {
    ElMessage.error(e?.message || '导出失败')
  }
}

onMounted(fetchList)
</script>

<template>
  <div>
    <h1 class="page-title mb-1">AI线索管理</h1>
    <p class="mb-4 text-sm text-slate-500">
      来自前台在线咨询归档的线索（结束对话 / 闲置 / 离开页面）。同一会话仅入库一次。
    </p>
    <div class="card-panel">
      <SearchBar
        v-model="query"
        :fields="searchFields"
        @search="handleSearch"
        @reset="handleReset"
      >
        <template #actions>
          <el-button type="primary" @click="exportExcel">导出 Excel</el-button>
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
        <template #time="{ row }">{{ formatDateTime(row.createTime) }}</template>
        <template #status="{ row }">
          <el-dropdown trigger="click" @command="(cmd) => changeStatus(row, cmd)">
            <span>
              <StatusTag :status="row.status" type="lead" clickable />
            </span>
            <template #dropdown>
              <el-dropdown-menu>
                <el-dropdown-item command="待跟进">待跟进</el-dropdown-item>
                <el-dropdown-item command="已联系">已联系</el-dropdown-item>
                <el-dropdown-item command="无效线索">无效线索</el-dropdown-item>
              </el-dropdown-menu>
            </template>
          </el-dropdown>
        </template>
        <template #actions="{ row }">
          <el-button link type="primary" @click.stop="openDetail(row)">查看会话</el-button>
        </template>
      </DataTable>
    </div>

    <el-drawer v-model="drawerVisible" title="AI线索详情 / 会话记录" size="480px">
      <div v-loading="detailLoading">
        <template v-if="current">
          <el-descriptions :column="1" border class="mb-4">
            <el-descriptions-item label="姓名">{{ current.name }}</el-descriptions-item>
            <el-descriptions-item label="手机号">{{ current.phone }}</el-descriptions-item>
            <el-descriptions-item label="微信号">{{ current.wechat }}</el-descriptions-item>
            <el-descriptions-item label="地区">{{ current.area }}</el-descriptions-item>
            <el-descriptions-item label="需求备注">{{ current.remark }}</el-descriptions-item>
            <el-descriptions-item label="来源渠道">{{ current.channel }}</el-descriptions-item>
            <el-descriptions-item label="会话 ID">{{ current.sessionId || '-' }}</el-descriptions-item>
            <el-descriptions-item label="归档原因">{{ current.archiveReason || '-' }}</el-descriptions-item>
            <el-descriptions-item label="创建时间">
              {{ formatDateTime(current.createTime) }}
            </el-descriptions-item>
            <el-descriptions-item label="状态">
              <el-select
                :model-value="current.status"
                :disabled="statusUpdating"
                @change="(val) => changeStatus(current, val)"
              >
                <el-option label="待跟进" value="待跟进" />
                <el-option label="已联系" value="已联系" />
                <el-option label="无效线索" value="无效线索" />
              </el-select>
            </el-descriptions-item>
          </el-descriptions>

          <h3 class="mb-2 text-sm font-semibold text-slate-700">会话记录</h3>
          <div
            v-if="current.chatHistory?.length"
            class="max-h-[50vh] space-y-2 overflow-y-auto rounded-lg bg-slate-50 p-3"
          >
            <div
              v-for="(msg, idx) in current.chatHistory"
              :key="idx"
              class="text-sm leading-relaxed"
              :class="msg.role === 'user' ? 'text-right' : 'text-left'"
            >
              <span
                class="inline-block max-w-[90%] rounded-lg px-2.5 py-1.5"
                :class="
                  msg.role === 'user'
                    ? 'bg-blue-500 text-white'
                    : 'border border-slate-200 bg-white text-slate-700'
                "
              >
                {{ msg.content }}
              </span>
            </div>
          </div>
          <p v-else class="text-sm text-slate-400">暂无会话记录</p>
        </template>
      </div>
    </el-drawer>
  </div>
</template>
