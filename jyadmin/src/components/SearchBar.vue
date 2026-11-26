<script setup>
import { reactive, watch } from 'vue'

const props = defineProps({
  fields: {
    type: Array,
    default: () => [],
  },
  modelValue: {
    type: Object,
    default: () => ({}),
  },
})

const emit = defineEmits(['update:modelValue', 'search', 'reset'])

const form = reactive({})

function syncForm(value = {}) {
  props.fields.forEach((field) => {
    form[field.prop] = value[field.prop] ?? field.default ?? (field.type === 'daterange' ? [] : '')
  })
}

watch(
  () => props.modelValue,
  (value) => syncForm(value),
  { immediate: true, deep: true },
)

function emitModel() {
  emit('update:modelValue', { ...form })
}

function handleSearch() {
  emitModel()
  emit('search', { ...form })
}

function handleReset() {
  props.fields.forEach((field) => {
    form[field.prop] = field.default ?? (field.type === 'daterange' ? [] : '')
  })
  emitModel()
  emit('reset', { ...form })
}
</script>

<template>
  <div class="mb-4 flex flex-wrap items-end justify-between gap-3">
    <div class="flex flex-wrap items-end gap-3">
      <div v-for="field in fields" :key="field.prop" class="min-w-[160px]">
        <div class="mb-1 text-xs text-[var(--muted-gray)]">{{ field.label }}</div>
        <el-input
          v-if="field.type === 'input' || !field.type"
          v-model="form[field.prop]"
          clearable
          :placeholder="field.placeholder || `请输入${field.label}`"
          @keyup.enter="handleSearch"
        />
        <el-select
          v-else-if="field.type === 'select'"
          v-model="form[field.prop]"
          clearable
          class="w-full"
          :placeholder="field.placeholder || `请选择${field.label}`"
        >
          <el-option
            v-for="opt in field.options || []"
            :key="String(opt.value)"
            :label="opt.label"
            :value="opt.value"
          />
        </el-select>
        <el-date-picker
          v-else-if="field.type === 'daterange'"
          v-model="form[field.prop]"
          type="daterange"
          value-format="YYYY-MM-DD"
          start-placeholder="开始日期"
          end-placeholder="结束日期"
          class="!w-[260px]"
        />
      </div>

      <div class="flex gap-2 pb-0.5">
        <el-button type="primary" @click="handleSearch">搜索</el-button>
        <el-button @click="handleReset">重置</el-button>
      </div>
    </div>

    <div class="flex items-center gap-2">
      <slot name="actions" />
    </div>
  </div>
</template>
