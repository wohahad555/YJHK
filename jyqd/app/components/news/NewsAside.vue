<script setup>
defineProps({
  categories: {
    type: Array,
    required: true
  },
  category: {
    type: String,
    required: true
  },
  hotArticles: {
    type: Array,
    default: () => []
  }
})

const emit = defineEmits(['update:category'])
const { openConsult } = useConsult()
</script>

<template>
  <div class="flex flex-col gap-4">
    <div class="card p-5">
      <h2 class="text-[15px] font-medium text-ink">
        资讯分类
      </h2>
      <div class="mt-3 flex flex-col gap-1">
        <button
          v-for="item in categories"
          :key="item"
          type="button"
          class="flex h-9 items-center rounded-[8px] px-3 text-left text-[13px] transition"
          :class="category === item
            ? 'bg-brand-500 font-medium text-white'
            : 'text-body hover:bg-page hover:text-brand-500'"
          @click="emit('update:category', item)"
        >
          {{ item }}
        </button>
      </div>
    </div>

    <div
      v-if="hotArticles.length"
      class="card p-5"
    >
      <h2 class="text-[15px] font-medium text-ink">
        热门阅读
      </h2>
      <ul class="mt-3 flex flex-col gap-3">
        <li
          v-for="(item, index) in hotArticles"
          :key="item.id"
        >
          <NuxtLink
            :to="`/article/${item.id}`"
            class="flex gap-2.5 transition hover:text-brand-500"
          >
            <span class="mt-0.5 flex size-5 shrink-0 items-center justify-center rounded-[6px] bg-brand-50 text-[11px] font-medium text-brand-500">
              {{ index + 1 }}
            </span>
            <span class="clamp-2 text-[13px] leading-[1.5] text-ink">{{ item.title }}</span>
          </NuxtLink>
        </li>
      </ul>
    </div>

    <div class="card p-5">
      <p class="text-[14px] font-medium text-ink">
        报考有疑问？
      </p>
      <p class="mt-1.5 text-[13px] leading-[1.6] text-body">
        免费咨询，顾问协助核对报名条件与材料清单。
      </p>
      <button
        type="button"
        class="btn-gold mt-4 w-full"
        @click="openConsult('资讯中心咨询')"
      >
        免费咨询
      </button>
    </div>
  </div>
</template>
