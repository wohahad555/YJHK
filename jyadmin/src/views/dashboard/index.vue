<script setup>
import { nextTick, onBeforeUnmount, onMounted, reactive, ref } from 'vue'
import { useRouter } from 'vue-router'
import * as echarts from 'echarts'
import { getStats } from '@/api/stats'
import { getLeads } from '@/api/leads'
import { formatDateTime, formatSourceType, maskPhone } from '@/utils/format'
import StatusTag from '@/components/StatusTag.vue'

const router = useRouter()
const loading = ref(false)
const stats = reactive({
  todayLeadCount: 0,
  leadCount: 0,
  courseCount: 0,
  schoolCount: 0,
  pendingLeadCount: 0,
  articleCount: 0,
  trend: [],
  sourceStats: [],
})
const pendingLeads = ref([])
const trendRef = ref()
const sourceRef = ref()
let trendChart = null
let sourceChart = null

const cards = [
  { key: 'todayLeadCount', label: '今日新增线索', color: '#C9A961' },
  { key: 'leadCount', label: '总线索数', color: '#1B3A5C' },
  { key: 'courseCount', label: '在招课程', color: '#1B3A5C' },
  { key: 'schoolCount', label: '合作机构', color: '#1B3A5C' },
]

async function loadData() {
  loading.value = true
  try {
    const [statsData, leadsData] = await Promise.all([
      getStats(),
      getLeads({ status: '待跟进', page: 1, pageSize: 10 }),
    ])
    Object.assign(stats, statsData || {})
    if (Array.isArray(stats.sourceStats)) {
      stats.sourceStats = stats.sourceStats.map((item) => ({
        ...item,
        name: formatSourceType(item.name),
      }))
    }
    pendingLeads.value = leadsData?.list || []
    await nextTick()
    renderCharts()
  } finally {
    loading.value = false
  }
}

function renderCharts() {
  if (trendRef.value) {
    if (!trendChart) trendChart = echarts.init(trendRef.value)
    const trend = Array.isArray(stats.trend) ? stats.trend : []
    trendChart.setOption({
      color: ['#1B3A5C'],
      tooltip: { trigger: 'axis' },
      grid: { left: 40, right: 20, top: 30, bottom: 30 },
      xAxis: {
        type: 'category',
        data: trend.length
          ? trend.map((item) => item.date)
          : ['近7天', '近6天', '近5天', '近4天', '近3天', '近2天', '今天'],
      },
      yAxis: { type: 'value', minInterval: 1 },
      series: [
        {
          type: 'line',
          smooth: true,
          data: trend.length
            ? trend.map((item) => item.count)
            : [0, 0, 0, 0, 0, 0, stats.todayLeadCount || 0],
          areaStyle: { color: 'rgba(27,58,92,0.08)' },
        },
      ],
    })
  }

  if (sourceRef.value) {
    if (!sourceChart) sourceChart = echarts.init(sourceRef.value)
    const sourceStats = Array.isArray(stats.sourceStats) ? stats.sourceStats : []
    sourceChart.setOption({
      tooltip: { trigger: 'item' },
      color: ['#1B3A5C', '#C9A961', '#10B981', '#F59E0B', '#94A3B8'],
      series: [
        {
          type: 'pie',
          radius: ['40%', '68%'],
          data: sourceStats.length
            ? sourceStats
            : [{ name: '暂无数据', value: 1 }],
        },
      ],
    })
  }
}

function handleResize() {
  trendChart?.resize()
  sourceChart?.resize()
}

onMounted(() => {
  loadData()
  window.addEventListener('resize', handleResize)
})

onBeforeUnmount(() => {
  window.removeEventListener('resize', handleResize)
  trendChart?.dispose()
  sourceChart?.dispose()
  trendChart = null
  sourceChart = null
})
</script>

<template>
  <div v-loading="loading">
    <h1 class="page-title">工作台</h1>

    <div class="mb-5 grid grid-cols-1 gap-5 md:grid-cols-2 xl:grid-cols-4">
      <div v-for="card in cards" :key="card.key" class="card-panel">
        <div class="text-sm text-[var(--muted-gray)]">{{ card.label }}</div>
        <div class="mt-3 text-3xl font-semibold" :style="{ color: card.color }">
          {{ stats[card.key] || 0 }}
        </div>
      </div>
    </div>

    <div class="mb-5 grid grid-cols-1 gap-5 xl:grid-cols-2">
      <div class="card-panel">
        <div class="mb-3 text-lg font-semibold text-[var(--title-black)]">近 30 天线索趋势</div>
        <div ref="trendRef" class="h-[280px]" />
      </div>
      <div class="card-panel">
        <div class="mb-3 text-lg font-semibold text-[var(--title-black)]">来源渠道分布</div>
        <div ref="sourceRef" class="h-[280px]" />
      </div>
    </div>

    <div class="card-panel">
      <div class="mb-4 flex items-center justify-between">
        <div class="text-lg font-semibold text-[var(--title-black)]">待跟进线索</div>
        <el-button link type="primary" @click="router.push('/admin/leads')">查看全部</el-button>
      </div>
      <el-table :data="pendingLeads" style="width: 100%">
        <el-table-column label="手机号" min-width="120">
          <template #default="{ row }">{{ maskPhone(row.phone) }}</template>
        </el-table-column>
        <el-table-column prop="course" label="意向课程" min-width="160" />
        <el-table-column label="提交时间" min-width="160">
          <template #default="{ row }">{{ formatDateTime(row.submittedAt) }}</template>
        </el-table-column>
        <el-table-column label="状态" width="110">
          <template #default="{ row }">
            <StatusTag :status="row.status" type="lead" />
          </template>
        </el-table-column>
      </el-table>
    </div>
  </div>
</template>
