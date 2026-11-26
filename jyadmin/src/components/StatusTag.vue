<script setup>
import { computed } from 'vue'

const props = defineProps({
  status: {
    type: [String, Number, Boolean],
    default: '',
  },
  type: {
    type: String,
    default: 'lead',
  },
  clickable: {
    type: Boolean,
    default: false,
  },
})

const emit = defineEmits(['change'])

const STATUS_MAP = {
  lead: {
    待跟进: 'warning',
    已联系: 'primary',
    已报名: 'success',
    已流失: 'info',
    无效线索: 'info',
  },
  school: {
    已认证: 'success',
    待认证: 'warning',
  },
  course: {
    已上架: 'success',
    已下架: 'info',
  },
  article: {
    已发布: 'success',
    草稿: 'info',
  },
  banner: {
    启用: 'success',
    停用: 'info',
  },
  feedback: {
    待处理: 'warning',
    处理中: 'primary',
    已完成: 'success',
  },
}

const label = computed(() => {
  if (props.type === 'school') {
    return Number(props.status) === 1 ? '已认证' : '待认证'
  }
  if (props.type === 'banner') {
    return Number(props.status) === 1 ? '启用' : '停用'
  }
  if (props.type === 'article') {
    return props.status ? '已发布' : '草稿'
  }
  return String(props.status || '-')
})

const tagType = computed(() => {
  const map = STATUS_MAP[props.type] || {}
  return map[label.value] || 'info'
})

function handleClick() {
  if (props.clickable) emit('change', label.value)
}
</script>

<template>
  <el-tag
    :type="tagType"
    effect="light"
    :class="{ 'cursor-pointer': clickable }"
    @click="handleClick"
  >
    {{ label }}
  </el-tag>
</template>
