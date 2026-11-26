<script setup>
import { computed, onMounted, reactive, ref } from 'vue'
import { useRouter } from 'vue-router'
import { ElMessage, ElMessageBox } from 'element-plus'
import SearchBar from '@/components/SearchBar.vue'
import DataTable from '@/components/DataTable.vue'
import StatusTag from '@/components/StatusTag.vue'
import { deleteArticle, getArticles } from '@/api/articles'
import { formatDateTime } from '@/utils/format'
import { useDictOptions } from '@/composables/useDictOptions'

const { options, loadDictOptions, withAll } = useDictOptions()
const router = useRouter()
const loading = ref(false)
const list = ref([])
const total = ref(0)
const page = ref(1)
const pageSize = ref(12)

const query = reactive({
  category: '',
  keyword: '',
})

const searchFields = computed(() => [
  {
    prop: 'category',
    label: '分类',
    type: 'select',
    options: withAll(options.article_category),
  },
  {
    prop: 'keyword',
    label: '关键词',
    type: 'input',
    placeholder: '搜索标题',
  },
])

const columns = [
  { prop: 'title', label: '标题', minWidth: 220 },
  { prop: 'category', label: '分类', width: 120 },
  { prop: 'author', label: '作者', width: 120 },
  { prop: 'views', label: '阅读量', width: 100 },
  { prop: 'publishedAt', label: '发布时间', minWidth: 160, slot: 'publishedAt' },
  { prop: 'status', label: '状态', width: 100, slot: 'status' },
  { label: '操作', width: 150, fixed: 'right', slot: 'actions' },
]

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
    if (query.category) params.category = query.category
    if (query.keyword) params.keyword = query.keyword
    const data = await getArticles(params)
    list.value = data?.list || []
    total.value = data?.total || 0
  } finally {
    loading.value = false
  }
}

function openEdit(row) {
  router.push({
    path: '/admin/articles/edit',
    query: row?.id ? { id: row.id } : {},
  })
}

async function handleDelete(row) {
  await ElMessageBox.confirm(`确认删除文章「${row.title}」吗？`, '提示', {
    type: 'warning',
  })
  await deleteArticle(row.id)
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
    <h1 class="page-title">内容管理</h1>
    <div class="card-panel">
      <SearchBar
        v-model="query"
        :fields="searchFields"
        @search="applyQuery"
        @reset="applyQuery"
      >
        <template #actions>
          <el-button type="primary" @click="openEdit()">新增文章</el-button>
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
        <template #publishedAt="{ row }">
          {{ row.publishedAt ? formatDateTime(row.publishedAt) : '-' }}
        </template>
        <template #status="{ row }">
          <StatusTag :status="Boolean(row.publishedAt)" type="article" />
        </template>
        <template #actions="{ row }">
          <el-button link type="primary" @click="openEdit(row)">编辑</el-button>
          <el-button link type="danger" @click="handleDelete(row)">删除</el-button>
        </template>
      </DataTable>
    </div>
  </div>
</template>
