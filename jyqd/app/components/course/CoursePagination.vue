<script setup>
const props = defineProps({
  page: { type: Number, required: true },
  totalPages: { type: Number, required: true }
})

const emit = defineEmits(['update:page'])

const pages = computed(() => {
  const total = props.totalPages
  const current = props.page
  if (total <= 7) {
    return Array.from({ length: total }, (_, i) => i + 1)
  }

  const result = []
  const push = v => result.push(v)

  push(1)
  if (current > 3) push('…')

  const start = Math.max(2, current - 1)
  const end = Math.min(total - 1, current + 1)
  for (let i = start; i <= end; i++) push(i)

  if (current < total - 2) push('…')
  push(total)

  return result
})

function go(p) {
  if (p < 1 || p > props.totalPages || p === props.page) return
  emit('update:page', p)
}
</script>

<template>
  <nav
    v-if="totalPages > 1"
    class="mt-6 flex items-center justify-center gap-1"
    aria-label="分页"
  >
    <button
      type="button"
      class="flex size-8 items-center justify-center rounded-[8px] border border-line bg-white text-muted transition hover:border-brand-500 hover:text-brand-500 disabled:opacity-40"
      :disabled="page <= 1"
      aria-label="上一页"
      @click="go(page - 1)"
    >
      <UIcon
        name="i-lucide-chevron-left"
        class="size-3.5"
      />
    </button>

    <template
      v-for="(item, index) in pages"
      :key="`${item}-${index}`"
    >
      <span
        v-if="item === '…'"
        class="px-2 text-[13px] text-muted"
      >…</span>
      <button
        v-else
        type="button"
        class="flex size-8 items-center justify-center rounded-[8px] text-[13px] transition"
        :class="item === page
          ? 'bg-brand-500 font-medium text-white'
          : 'border border-line bg-white text-body hover:border-brand-500'"
        :aria-current="item === page ? 'page' : undefined"
        @click="go(item)"
      >
        {{ item }}
      </button>
    </template>

    <button
      type="button"
      class="flex size-8 items-center justify-center rounded-[8px] border border-line bg-white text-muted transition hover:border-brand-500 hover:text-brand-500 disabled:opacity-40"
      :disabled="page >= totalPages"
      aria-label="下一页"
      @click="go(page + 1)"
    >
      <UIcon
        name="i-lucide-chevron-right"
        class="size-3.5"
      />
    </button>
  </nav>
</template>
