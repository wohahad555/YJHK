<script setup>
import { computed, reactive, ref, watch } from 'vue'
import { uploadImage } from '@/api/upload'
import RichEditor from '@/components/RichEditor.vue'

const props = defineProps({
  visible: {
    type: Boolean,
    default: false,
  },
  title: {
    type: String,
    default: '',
  },
  fields: {
    type: Array,
    default: () => [],
  },
  modelValue: {
    type: Object,
    default: () => ({}),
  },
  confirmText: {
    type: String,
    default: '保存',
  },
  width: {
    type: String,
    default: '640px',
  },
  loading: {
    type: Boolean,
    default: false,
  },
})

const emit = defineEmits(['update:visible', 'update:modelValue', 'submit', 'cancel'])

const formRef = ref()
const form = reactive({})
const uploading = ref(false)
const previewError = reactive({})

const dialogVisible = computed({
  get: () => props.visible,
  set: (val) => emit('update:visible', val),
})

const regularFields = computed(() => props.fields.filter((field) => !field.section))
const seoFields = computed(() => props.fields.filter((field) => field.section === 'seo'))
const collapsedSections = ref([])

const rules = computed(() => {
  const result = {}
  props.fields.forEach((field) => {
    if (field.required) {
      result[field.prop] = [
        {
          required: true,
          message: `${field.label}不能为空`,
          trigger: field.type === 'select' || field.type === 'switch' ? 'change' : 'blur',
        },
      ]
    }
    if (field.rules) {
      result[field.prop] = [...(result[field.prop] || []), ...field.rules]
    }
  })
  return result
})

function resetForm(value = {}) {
  props.fields.forEach((field) => {
    if (field.type === 'switch') {
      form[field.prop] = value[field.prop] ?? field.default ?? false
    } else if (field.type === 'number') {
      form[field.prop] = value[field.prop] ?? field.default ?? 0
    } else if (field.type === 'tags' || field.type === 'list') {
      form[field.prop] = value[field.prop] ?? field.default ?? []
    } else if (field.type === 'outline-list') {
      form[field.prop] = value[field.prop] ?? field.default ?? [{ title: '', content: '' }]
    } else if (field.type === 'teacher-list') {
      form[field.prop] = value[field.prop] ?? field.default ?? [{ name: '', subject: '', bio: '' }]
    } else {
      form[field.prop] = value[field.prop] ?? field.default ?? ''
    }
  })
}

watch(
  () => props.visible,
  (visible) => {
    if (visible) {
      resetForm(props.modelValue || {})
      collapsedSections.value = []
    }
  },
  { immediate: true },
)

async function handleUpload({ file }, field) {
  uploading.value = true
  previewError[field.prop] = ''
  try {
    const data = await uploadImage(file, field.folder || 'admin')
    const url = typeof data === 'string' ? data : data?.url
    if (!url) {
      throw new Error('上传成功但未返回图片地址')
    }
    form[field.prop] = url
    // 同步到父级，避免保存时丢图
    emit('update:modelValue', { ...props.modelValue, ...form })
  } finally {
    uploading.value = false
  }
}

function onPreviewError(prop) {
  previewError[prop] =
    '图片无法访问（403）。请在阿里云 OSS 关闭「阻止公共访问」，或将 Bucket/对象设为公共读后重新上传。'
}

async function handleSubmit() {
  await formRef.value?.validate()
  emit('update:modelValue', { ...form })
  emit('submit', { ...form })
}

function handleClose() {
  emit('cancel')
  dialogVisible.value = false
}
</script>

<template>
  <el-dialog
    v-model="dialogVisible"
    :title="title"
    :width="width"
    append-to-body
    destroy-on-close
    class="admin-form-dialog"
    @close="handleClose"
  >
    <el-form ref="formRef" :model="form" :rules="rules" label-width="100px">
      <el-form-item
        v-for="field in regularFields"
        :key="field.prop"
        :label="field.label"
        :prop="field.prop"
      >
        <el-input
          v-if="field.type === 'input' || !field.type"
          v-model="form[field.prop]"
          :placeholder="field.placeholder || `请输入${field.label}`"
          :maxlength="field.maxlength"
          :show-word-limit="Boolean(field.maxlength)"
          clearable
        />
        <el-input
          v-else-if="field.type === 'textarea'"
          v-model="form[field.prop]"
          type="textarea"
          :rows="field.rows || 4"
          :placeholder="field.placeholder || `请输入${field.label}`"
          :maxlength="field.maxlength"
          :show-word-limit="Boolean(field.maxlength)"
        />
        <RichEditor
          v-else-if="field.type === 'richtext'"
          v-model="form[field.prop]"
          :placeholder="field.placeholder || `请输入${field.label}`"
          :folder="field.folder || 'admin'"
          :height="field.height || 280"
        />
        <el-input-number
          v-else-if="field.type === 'number'"
          v-model="form[field.prop]"
          :min="field.min ?? 0"
          class="!w-full"
        />
        <el-select
          v-else-if="field.type === 'select'"
          v-model="form[field.prop]"
          class="w-full"
          clearable
          filterable
          :placeholder="field.placeholder || `请选择${field.label}`"
        >
          <el-option
            v-for="opt in field.options || []"
            :key="String(opt.value)"
            :label="opt.label"
            :value="opt.value"
          />
        </el-select>
        <el-switch
          v-else-if="field.type === 'switch'"
          v-model="form[field.prop]"
        />
        <el-select
          v-else-if="field.type === 'tags'"
          v-model="form[field.prop]"
          class="w-full"
          multiple
          filterable
          allow-create
          default-first-option
          :placeholder="field.placeholder || '输入后回车添加'"
        >
          <el-option
            v-for="opt in field.options || []"
            :key="String(opt.value)"
            :label="opt.label"
            :value="opt.value"
          />
        </el-select>
        <div v-else-if="field.type === 'upload'" class="w-full">
          <el-upload
            :show-file-list="false"
            :http-request="(options) => handleUpload(options, field)"
            accept="image/jpeg,image/png,image/webp,image/gif"
          >
            <el-button :loading="uploading">上传图片</el-button>
          </el-upload>
          <p v-if="field.tip" class="mt-2 text-xs text-[var(--muted-gray)]">
            {{ field.tip }}
          </p>
          <div v-if="form[field.prop]" class="mt-3 space-y-2">
            <img
              :src="form[field.prop]"
              alt="preview"
              class="h-24 max-w-full rounded-lg object-cover border border-[var(--el-border-color)]"
              @error="onPreviewError(field.prop)"
              @load="previewError[field.prop] = ''"
            />
            <p
              v-if="previewError[field.prop]"
              class="text-xs text-[var(--el-color-danger)]"
            >
              {{ previewError[field.prop] }}
            </p>
            <p class="text-xs text-[var(--muted-gray)] break-all">{{ form[field.prop] }}</p>
          </div>
        </div>
        <div v-else-if="field.type === 'list'" class="w-full space-y-2">
          <div
            v-for="(item, index) in form[field.prop]"
            :key="index"
            class="flex gap-2"
          >
            <el-input v-model="form[field.prop][index]" :placeholder="`第 ${index + 1} 项`" />
            <el-button @click="form[field.prop].splice(index, 1)">删除</el-button>
          </div>
          <el-button @click="form[field.prop].push('')">添加一项</el-button>
        </div>
        <div v-else-if="field.type === 'outline-list'" class="w-full space-y-3">
          <div
            v-for="(item, index) in form[field.prop]"
            :key="index"
            class="rounded-lg border border-[var(--el-border-color)] p-3 space-y-2"
          >
            <div class="flex gap-2">
              <el-input v-model="item.title" placeholder="章节标题" />
              <el-button @click="form[field.prop].splice(index, 1)">删除</el-button>
            </div>
            <el-input
              v-model="item.content"
              type="textarea"
              :rows="2"
              placeholder="章节内容"
            />
          </div>
          <el-button @click="form[field.prop].push({ title: '', content: '' })">添加章节</el-button>
        </div>
        <div v-else-if="field.type === 'teacher-list'" class="w-full space-y-3">
          <div
            v-for="(item, index) in form[field.prop]"
            :key="index"
            class="rounded-lg border border-[var(--el-border-color)] p-3 space-y-2"
          >
            <div class="flex gap-2">
              <el-input v-model="item.name" placeholder="姓名" />
              <el-input v-model="item.subject" placeholder="科目/方向" />
              <el-button @click="form[field.prop].splice(index, 1)">删除</el-button>
            </div>
            <el-input
              v-model="item.bio"
              type="textarea"
              :rows="2"
              placeholder="简介"
            />
          </div>
          <el-button @click="form[field.prop].push({ name: '', subject: '', bio: '' })">添加师资</el-button>
        </div>
      </el-form-item>
      <el-collapse
        v-if="seoFields.length"
        v-model="collapsedSections"
        class="mb-4"
      >
        <el-collapse-item
          title="SEO 设置（选填）"
          name="seo"
        >
          <el-form-item
            v-for="field in seoFields"
            :key="field.prop"
            :label="field.label"
            :prop="field.prop"
          >
            <el-input
              v-if="field.type !== 'textarea'"
              v-model="form[field.prop]"
              :placeholder="field.placeholder || `请输入${field.label}`"
              :maxlength="field.maxlength"
              :show-word-limit="Boolean(field.maxlength)"
              clearable
            />
            <el-input
              v-else
              v-model="form[field.prop]"
              type="textarea"
              :rows="field.rows || 4"
              :placeholder="field.placeholder || `请输入${field.label}`"
              :maxlength="field.maxlength"
              :show-word-limit="Boolean(field.maxlength)"
            />
          </el-form-item>
        </el-collapse-item>
      </el-collapse>
    </el-form>

    <template #footer>
      <el-button @click="handleClose">取消</el-button>
      <el-button type="primary" :loading="loading" @click="handleSubmit">
        {{ confirmText }}
      </el-button>
    </template>
  </el-dialog>
</template>

<style>
.admin-form-dialog .el-dialog__body {
  max-height: min(70vh, 720px);
  overflow-y: auto;
}
</style>
