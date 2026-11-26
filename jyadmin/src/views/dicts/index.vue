<script setup>
import { computed, onMounted, reactive, ref, watch } from 'vue'
import { ElMessage, ElMessageBox } from 'element-plus'
import {
  createDict,
  deleteDict,
  getDicts,
  getDictTypes,
  updateDict,
} from '@/api/dicts'
import { loadDictOptions } from '@/composables/useDictOptions'

const loading = ref(false)
const saving = ref(false)
const types = ref([])
const activeType = ref('course_category')
const list = ref([])
const modalVisible = ref(false)
const editingId = ref(null)

const form = reactive({
  label: '',
  value: '',
  sort: 0,
  enabled: true,
})

const typeLabel = computed(() => {
  return types.value.find((item) => item.value === activeType.value)?.label || '字典'
})

async function loadTypes() {
  const data = await getDictTypes()
  types.value = Array.isArray(data) ? data : []
  if (!types.value.find((item) => item.value === activeType.value) && types.value[0]) {
    activeType.value = types.value[0].value
  }
}

async function fetchList() {
  loading.value = true
  try {
    const data = await getDicts({ type: activeType.value })
    list.value = Array.isArray(data) ? data : []
  } finally {
    loading.value = false
  }
}

function openCreate() {
  editingId.value = null
  Object.assign(form, {
    label: '',
    value: '',
    sort: (list.value[list.value.length - 1]?.sort || 0) + 1,
    enabled: true,
  })
  modalVisible.value = true
}

function openEdit(row) {
  editingId.value = row.id
  Object.assign(form, {
    label: row.label,
    value: row.value,
    sort: row.sort || 0,
    enabled: Number(row.enabled) === 1,
  })
  modalVisible.value = true
}

async function handleSubmit() {
  if (!form.label.trim() || !form.value.trim()) {
    ElMessage.warning('请填写名称和取值')
    return
  }
  saving.value = true
  try {
    const payload = {
      label: form.label.trim(),
      value: form.value.trim(),
      sort: Number(form.sort) || 0,
      enabled: form.enabled ? 1 : 0,
    }
    if (editingId.value) {
      await updateDict(editingId.value, payload)
      ElMessage.success('已更新')
    } else {
      await createDict({
        type: activeType.value,
        ...payload,
      })
      ElMessage.success('已新增')
    }
    modalVisible.value = false
    await fetchList()
    await loadDictOptions(true)
  } finally {
    saving.value = false
  }
}

async function toggleEnabled(row) {
  const next = Number(row.enabled) === 1 ? 0 : 1
  await updateDict(row.id, { enabled: next })
  ElMessage.success(next === 1 ? '已启用' : '已停用')
  await fetchList()
  await loadDictOptions(true)
}

async function handleDelete(row) {
  await ElMessageBox.confirm(`确认删除「${row.label}」吗？删除后筛选和表单将不再显示该项。`, '提示', {
    type: 'warning',
  })
  await deleteDict(row.id)
  ElMessage.success('已删除')
  await fetchList()
  await loadDictOptions(true)
}

watch(activeType, fetchList)

onMounted(async () => {
  await loadTypes()
  await fetchList()
})
</script>

<template>
  <div>
    <div class="mb-5 flex flex-wrap items-center justify-between gap-3">
      <div>
        <h1 class="page-title mb-1">参数配置</h1>
        <p class="text-sm text-[var(--muted-gray)]">
          机构分类、课程分类、地区、上课形式等可在此增删，与前台筛选选项保持一致。
        </p>
      </div>
      <el-button type="primary" @click="openCreate">新增{{ typeLabel }}</el-button>
    </div>

    <div class="card-panel">
      <el-tabs v-model="activeType">
        <el-tab-pane
          v-for="item in types"
          :key="item.value"
          :label="item.label"
          :name="item.value"
        />
      </el-tabs>

      <el-table v-loading="loading" :data="list" style="width: 100%">
        <el-table-column prop="label" label="显示名称" min-width="160" />
        <el-table-column prop="value" label="存储取值" min-width="160" />
        <el-table-column prop="sort" label="排序" width="90" />
        <el-table-column label="状态" width="100">
          <template #default="{ row }">
            <el-tag :type="Number(row.enabled) === 1 ? 'success' : 'info'" effect="light">
              {{ Number(row.enabled) === 1 ? '启用' : '停用' }}
            </el-tag>
          </template>
        </el-table-column>
        <el-table-column label="操作" width="220" fixed="right">
          <template #default="{ row }">
            <el-button link type="primary" @click="openEdit(row)">编辑</el-button>
            <el-button link type="primary" @click="toggleEnabled(row)">
              {{ Number(row.enabled) === 1 ? '停用' : '启用' }}
            </el-button>
            <el-button link type="danger" @click="handleDelete(row)">删除</el-button>
          </template>
        </el-table-column>
      </el-table>
    </div>

    <el-dialog
      v-model="modalVisible"
      :title="editingId ? `编辑${typeLabel}` : `新增${typeLabel}`"
      width="480px"
      append-to-body
      destroy-on-close
    >
      <el-form label-width="90px">
        <el-form-item label="显示名称" required>
          <el-input v-model="form.label" placeholder="如：学历提升" />
        </el-form-item>
        <el-form-item label="存储取值" required>
          <el-input
            v-model="form.value"
            placeholder="写入数据库的值，建议与显示名称一致"
            :disabled="Boolean(editingId)"
          />
        </el-form-item>
        <el-form-item label="排序">
          <el-input-number v-model="form.sort" :min="0" class="!w-full" />
        </el-form-item>
        <el-form-item label="启用">
          <el-switch v-model="form.enabled" />
        </el-form-item>
      </el-form>
      <template #footer>
        <el-button @click="modalVisible = false">取消</el-button>
        <el-button type="primary" :loading="saving" @click="handleSubmit">保存</el-button>
      </template>
    </el-dialog>
  </div>
</template>
