<script setup>
import { computed } from 'vue'

const props = defineProps({
  columns: {
    type: Array,
    default: () => [],
  },
  data: {
    type: Array,
    default: () => [],
  },
  loading: {
    type: Boolean,
    default: false,
  },
  total: {
    type: Number,
    default: 0,
  },
  page: {
    type: Number,
    default: 1,
  },
  pageSize: {
    type: Number,
    default: 12,
  },
  rowKey: {
    type: String,
    default: 'id',
  },
})

const emit = defineEmits(['update:page', 'update:pageSize', 'change', 'row-click'])

const currentPage = computed({
  get: () => props.page,
  set: (val) => emit('update:page', val),
})

const currentPageSize = computed({
  get: () => props.pageSize,
  set: (val) => emit('update:pageSize', val),
})

function handleSizeChange(size) {
  currentPageSize.value = size
  currentPage.value = 1
  emit('change', { page: 1, pageSize: size })
}

function handlePageChange(page) {
  currentPage.value = page
  emit('change', { page, pageSize: currentPageSize.value })
}
</script>

<template>
  <div>
    <el-table
      v-loading="loading"
      :data="data"
      :row-key="rowKey"
      style="width: 100%"
      :header-cell-style="{
        background: '#F8FAFC',
        color: '#0F172A',
        fontWeight: 500,
        fontSize: '15px',
      }"
      :row-style="{ height: '52px' }"
      @row-click="(row) => emit('row-click', row)"
    >
      <el-table-column
        v-for="col in columns"
        :key="col.prop || col.slot || col.label"
        :prop="col.prop"
        :label="col.label"
        :width="col.width"
        :min-width="col.minWidth"
        :fixed="col.fixed"
        :align="col.align || 'left'"
        :show-overflow-tooltip="col.tooltip !== false"
      >
        <template #default="scope">
          <slot
            v-if="col.slot"
            :name="col.slot"
            v-bind="scope"
          />
          <span v-else>{{ scope.row[col.prop] ?? '-' }}</span>
        </template>
      </el-table-column>
    </el-table>

    <div class="mt-4 flex justify-end">
      <el-pagination
        v-model:current-page="currentPage"
        v-model:page-size="currentPageSize"
        background
        layout="total, sizes, prev, pager, next"
        :total="total"
        :page-sizes="[12, 20, 50]"
        @size-change="handleSizeChange"
        @current-change="handlePageChange"
      />
    </div>
  </div>
</template>
