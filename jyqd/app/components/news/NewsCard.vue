<script setup>
defineProps({

  article: {

    type: Object,

    required: true

  },

  /** row：列表横排；featured：大卡片 */

  variant: {

    type: String,

    default: 'row',

    validator: v => ['row', 'featured'].includes(v)

  }

})
</script>

<template>
  <article

    v-if="variant === 'featured'"

    class="card card-lift overflow-hidden"
  >
    <NuxtLink

      :to="`/article/${article.id}`"

      class="relative block aspect-[16/9] overflow-hidden"

      :style="{ background: article.gradient }"
    >

      <span class="sr-only">{{ article.title }}</span>

      <div

        class="absolute inset-0"

        style="background: linear-gradient(180deg, rgba(15,23,42,0.05) 0%, rgba(15,23,42,0.55) 100%)"
      />

      <span

        class="absolute left-4 top-4 rounded-[6px] px-2 py-0.5 text-[12px]"

        :class="article.category === '平台动态' ? 'bg-gold-50 text-gold-500' : 'bg-white/90 text-brand-500'"
      >

        {{ article.category }}

      </span>

    </NuxtLink>

    <div class="p-5">
      <h2 class="clamp-2 text-[18px] font-medium leading-[1.45] text-ink transition hover:text-brand-500">
        <NuxtLink :to="`/article/${article.id}`">

          {{ article.title }}

        </NuxtLink>
      </h2>

      <p class="clamp-2 mt-2 text-[14px] leading-[1.7] text-body">
        {{ article.summary }}
      </p>

      <p class="t-aux mt-3 flex flex-wrap items-center gap-3">
        <span class="inline-flex items-center gap-1">

          <UIcon

            name="i-lucide-calendar"

            class="size-[13px]"
          />

          {{ article.date }}

        </span>

        <span class="inline-flex items-center gap-1">

          <UIcon

            name="i-lucide-eye"

            class="size-[13px]"
          />

          阅读 {{ article.views }}

        </span>
      </p>
    </div>
  </article>

  <article

    v-else

    class="card card-lift flex gap-4 p-4 sm:p-5"
  >
    <NuxtLink

      :to="`/article/${article.id}`"

      class="relative h-[88px] w-[112px] shrink-0 overflow-hidden rounded-btn sm:h-[100px] sm:w-[140px]"

      :style="{ background: article.gradient }"
    >

      <span class="sr-only">{{ article.title }}</span>

    </NuxtLink>

    <div class="min-w-0 flex-1">
      <div class="flex flex-wrap items-center gap-2">
        <span

          class="rounded-[6px] px-1.5 py-0.5 text-[11px]"

          :class="article.category === '平台动态' ? 'bg-gold-50 text-gold-500' : 'bg-brand-50 text-brand-500'"
        >

          {{ article.category }}

        </span>

        <span class="t-aux">阅读 {{ article.views }}</span>
      </div>

      <h3 class="clamp-2 mt-1.5 text-[16px] font-medium leading-[1.5] text-ink transition hover:text-brand-500 sm:text-[17px]">
        <NuxtLink :to="`/article/${article.id}`">

          {{ article.title }}

        </NuxtLink>
      </h3>

      <p class="clamp-2 mt-1.5 text-[13px] leading-[1.6] text-body sm:text-[14px]">
        {{ article.summary }}
      </p>

      <p class="t-aux mt-2 flex items-center gap-1.5">
        <UIcon

          name="i-lucide-calendar"

          class="size-[13px]"
        />

        {{ article.date }}
      </p>
    </div>
  </article>
</template>
