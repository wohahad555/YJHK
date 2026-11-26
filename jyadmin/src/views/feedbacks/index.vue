<script setup>
import { onMounted, reactive, ref } from 'vue'
import { ElMessage } from 'element-plus'
import SearchBar from '@/components/SearchBar.vue'
import DataTable from '@/components/DataTable.vue'
import StatusTag from '@/components/StatusTag.vue'
import { getFeedbacks, updateFeedbackStatus } from '@/api/feedbacks'
import { formatDateTime } from '@/utils/format'

const loading = ref(false)
const list = ref([])
const total = ref(0)
const page = ref(1)
const pageSize = ref(12)

const query = reactive({
  phone: '',
  type: '',
  status: '',
})

const searchFields = [
  { prop: 'phone', label: '手机号', type: 'input', placeholder: '搜索手机号' },
  {
    prop: 'type',
    label: '类型',
    type: 'select',
    options: [
      { label: '全部', value: '' },
      { label: '服务投诉', value: '服务投诉' },
      { label: '内容纠错', value: '内容纠错' },
      { label: '合作建议', value: '合作建议' },
      { label: '其他', value: '其他' },
    ],
  },
  {
    prop: 'status',
    label: '状态',
    type: 'select',
    options: [
      { label: '全部', value: '' },
      { label: '待处理', value: '待处理' },
      { label: '处理中', value: '处理中' },
      { label: '已完成', value: '已完成' },
    ],
  },
]

const columns = [
  { prop: 'name', label: '姓名', width: 100 },
  { prop: 'phone', label: '手机号', width: 130 },
  { prop: 'type', label: '类型', width: 110 },
  { prop: 'content', label: '内容', minWidth: 220 },
  { prop: 'status', label: '状态', width: 110, slot: 'status' },
  { prop: 'createdAt', label: '提交时间', minWidth: 160, slot: 'time' },
  { label: '操作', width: 160, fixed: 'right', slot: 'actions' },
]

const statusOptions = ['待处理', '处理中', '已完成']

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
    if (query.phone) params.phone = query.phone
    if (query.type) params.type = query.type
    if (query.status) params.status = query.status
    const data = await getFeedbacks(params)
    list.value = data?.list || []
    total.value = data?.total || 0
  } finally {
    loading.value = false
  }
}

async function changeStatus(row, status) {
  await updateFeedbackStatus(row.id, { status })
  ElMessage.success('状态已更新')
  fetchList()
}

onMounted(fetchList)
</script>

<template>
  <div>
    <h1 class="page-title">投诉建议</h1>
    <SearchBar :fields="searchFields" :model-value="query" @search="applyQuery" />
    <DataTable
      v-loading="loading"
      :columns="columns"
      :data="list"
      :total="total"
      :page="page"
      :page-size="pageSize"
      @update:page="(v) => { page = v; fetchList() }"
      @update:page-size="(v) => { pageSize = v; page = 1; fetchList() }"
    >
      <template #status="{ row }">
        <StatusTag :status="row.status" type="feedback" />
      </template>
      <template #time="{ row }">
        {{ formatDateTime(row.createdAt) }}
      </template>
      <template #actions="{ row }">
        <el-dropdown trigger="click" @command="(cmd) => changeStatus(row, cmd)">
          <el-button link type="primary">改状态</el-button>
          <template #dropdown>
            <el-dropdown-menu>
              <el-dropdown-item
                v-for="item in statusOptions"
                :key="item"
                :command="item"
                :disabled="row.status === item"
              >
                {{ item }}
              </el-dropdown-item>
            </el-dropdown-menu>
          </template>
        </el-dropdown>
      </template>
    </DataTable>
  </div>
</template>
