<script setup>
import '@wangeditor/editor/dist/css/style.css'
import { onBeforeUnmount, shallowRef, watch } from 'vue'
import { Editor, Toolbar } from '@wangeditor/editor-for-vue'
import { uploadImage } from '@/api/upload'

const props = defineProps({
  modelValue: {
    type: String,
    default: '',
  },
  placeholder: {
    type: String,
    default: '请输入内容',
  },
  folder: {
    type: String,
    default: 'articles',
  },
  height: {
    type: Number,
    default: 360,
  },
})

const emit = defineEmits(['update:modelValue'])
const editorRef = shallowRef()

const toolbarConfig = {
  excludeKeys: ['insertVideo', 'uploadVideo', 'group-video'],
}

const editorConfig = {
  placeholder: props.placeholder,
  MENU_CONF: {
    uploadImage: {
      async customUpload(file, insertFn) {
        const data = await uploadImage(file, props.folder)
        const url = data?.url || data
        insertFn(url, file.name, url)
      },
    },
  },
}

function sanitizeHtml(html = '') {
  return html
    .replace(/<script[\s\S]*?>[\s\S]*?<\/script>/gi, '')
    .replace(/\son\w+="[^"]*"/gi, '')
    .replace(/\son\w+='[^']*'/gi, '')
}

function isEmptyHtml(html = '') {
  const text = html.replace(/<p><br><\/p>/g, '').replace(/<br\s*\/?>/gi, '').trim()
  return !text || text === '<p></p>'
}

function handleCreated(editor) {
  editorRef.value = editor
  if (props.modelValue) {
    editor.setHtml(props.modelValue)
  }
}

function handleChange(editor) {
  const html = sanitizeHtml(editor.getHtml())
  emit('update:modelValue', isEmptyHtml(html) ? '' : html)
}

watch(
  () => props.modelValue,
  (value) => {
    const editor = editorRef.value
    if (!editor) return
    const next = value || ''
    const current = editor.getHtml()
    if (next !== current && !(isEmptyHtml(next) && isEmptyHtml(current))) {
      editor.setHtml(next)
    }
  },
)

onBeforeUnmount(() => {
  const editor = editorRef.value
  if (!editor) return
  editor.destroy()
  editorRef.value = null
})
</script>

<template>
  <div class="wangeditor-wrap overflow-hidden rounded-[10px] border border-[var(--border-line)]">
    <Toolbar
      :editor="editorRef"
      :defaultConfig="toolbarConfig"
      mode="default"
      class="border-b border-[var(--border-line)]"
    />
    <Editor
      :defaultConfig="editorConfig"
      mode="default"
      :style="{ height: `${height}px`, overflowY: 'hidden' }"
      @onCreated="handleCreated"
      @onChange="handleChange"
    />
  </div>
</template>

<style>
.wangeditor-wrap .w-e-toolbar {
  background: #f8fafc !important;
  border: none !important;
}

.wangeditor-wrap .w-e-text-container {
  border: none !important;
}

.wangeditor-wrap .w-e-text-placeholder {
  color: #94a3b8;
  font-style: normal;
}

.wangeditor-wrap img {
  max-width: 100%;
  border-radius: 8px;
}

.w-e-bar-item-menus-container,
.w-e-select-list,
.w-e-drop-panel,
.w-e-modal {
  z-index: 4000 !important;
}
</style>
