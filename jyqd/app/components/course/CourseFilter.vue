<script setup>
defineProps({
  categories: { type: Array, required: true },
  modes: { type: Array, required: true },
  category: { type: String, default: '全部' },
  mode: { type: String, default: '不限' }
})

const emit = defineEmits(['update:category', 'update:mode', 'reset'])
</script>

<template>
  <div class="card p-5">
    <div class="flex items-center justify-between">
      <p class="text-[15px] font-medium text-ink">
        筛选
      </p>
      <button
        type="button"
        class="text-[13px] text-brand-500 transition hover:underline"
        @click="emit('reset')"
      >
        重置
      </button>
    </div>

    <div class="mt-5">
      <p class="text-[13px] font-medium text-ink">
        课程类型
      </p>
      <div class="mt-2 flex flex-col gap-1">
        <button
          v-for="item in categories"
          :key="item"
          type="button"
          class="filter-item text-left"
          :class="{ 'is-active': category === item }"
          @click="emit('update:category', item)"
        >
          {{ item }}
        </button>
      </div>
    </div>

    <div class="mt-5 border-t border-line pt-5">
      <p class="text-[13px] font-medium text-ink">
        上课形式
      </p>
      <div class="mt-2 flex flex-col gap-1">
        <button
          v-for="item in modes"
          :key="item"
          type="button"
          class="filter-item text-left"
          :class="{ 'is-active': mode === item }"
          @click="emit('update:mode', item)"
        >
          {{ item }}
        </button>
      </div>
    </div>
  </div>
</template>
