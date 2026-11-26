<script setup>
import { nextTick, onBeforeUnmount, onMounted, reactive, ref, watch } from 'vue'
import * as echarts from 'echarts'
import { getStats } from '@/api/stats'
import { formatSourceType } from '@/utils/format'

const loading = ref(false)
const activeTab = ref('trend')
const range = ref('30')
const chartRef = ref()
let chartInstance = null

const stats = reactive({
  todayLeadCount: 0,
  leadCount: 0,
  courseCount: 0,
  schoolCount: 0,
  pendingLeadCount: 0,
  articleCount: 0,
  trend: [],
  sourceStats: [],
  courseRank: [],
  schoolRank: [],
})

async function loadData() {
  loading.value = true
  try {
    const data = await getStats()
    Object.assign(stats, data || {})
    if (Array.isArray(stats.sourceStats)) {
      stats.sourceStats = stats.sourceStats.map((item) => ({
        ...item,
        name: formatSourceType(item.name),
      }))
    }
    await nextTick()
    renderChart()
  } finally {
    loading.value = false
  }
}

function renderChart() {
  if (!chartRef.value) return
  if (!chartInstance) chartInstance = echarts.init(chartRef.value)

  if (activeTab.value === 'trend') {
    const days = Number(range.value) || 30
    const trend = (stats.trend || []).slice(-days)
    chartInstance.setOption({
      color: ['#1B3A5C'],
      tooltip: { trigger: 'axis' },
      grid: { left: 40, right: 20, top: 30, bottom: 30 },
      xAxis: { type: 'category', data: trend.map((item) => item.date) },
      yAxis: { type: 'value', minInterval: 1 },
      series: [{ type: 'line', smooth: true, data: trend.map((item) => item.count) }],
    }, true)
    return
  }

  if (activeTab.value === 'source') {
    chartInstance.setOption({
      tooltip: { trigger: 'item' },
      color: ['#1B3A5C', '#C9A961', '#10B981', '#F59E0B', '#94A3B8'],
      series: [
        {
          type: 'pie',
          radius: ['35%', '65%'],
          data: stats.sourceStats?.length
            ? stats.sourceStats
            : [{ name: '暂无数据', value: 1 }],
        },
      ],
    }, true)
    return
  }

  const rankData =
    activeTab.value === 'course' ? stats.courseRank || [] : stats.schoolRank || []
  chartInstance.setOption({
    tooltip: { trigger: 'axis' },
    grid: { left: 120, right: 30, top: 20, bottom: 20 },
    xAxis: { type: 'value', minInterval: 1 },
    yAxis: {
      type: 'category',
      data: rankData.map((item) => item.name).reverse(),
    },
    series: [
      {
        type: 'bar',
        data: rankData.map((item) => item.value).reverse(),
        itemStyle: { color: '#1B3A5C' },
      },
    ],
  }, true)
}

function handleResize() {
  chartInstance?.resize()
}

watch([activeTab, range], async () => {
  await nextTick()
  renderChart()
})

onMounted(() => {
  loadData()
  window.addEventListener('resize', handleResize)
})

onBeforeUnmount(() => {
  window.removeEventListener('resize', handleResize)
  chartInstance?.dispose()
  chartInstance = null
})
</script>

<template>
  <div v-loading="loading">
    <div class="mb-5 flex flex-wrap items-center justify-between gap-3">
      <h1 class="page-title mb-0">数据统计</h1>
      <el-radio-group v-model="range" size="small">
        <el-radio-button value="7">近 7 天</el-radio-button>
        <el-radio-button value="30">近 30 天</el-radio-button>
      </el-radio-group>
    </div>

    <div class="card-panel">
      <el-tabs v-model="activeTab">
        <el-tab-pane label="线索趋势" name="trend" />
        <el-tab-pane label="来源分析" name="source" />
        <el-tab-pane label="课程排行" name="course" />
        <el-tab-pane label="机构排行" name="school" />
      </el-tabs>

      <div ref="chartRef" class="h-[380px]" />

      <div v-if="activeTab === 'source'" class="mt-4">
        <el-table :data="stats.sourceStats || []" style="width: 100%">
          <el-table-column prop="name" label="来源类型" />
          <el-table-column prop="value" label="线索数" width="120" />
        </el-table>
      </div>
    </div>
  </div>
</template>
