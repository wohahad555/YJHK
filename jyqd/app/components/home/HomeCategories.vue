<script setup>
const diamondCats = [
  { icon: 'i-lucide-graduation-cap', label: '学历提升', desc: '成考 · 自考 · 专升本' },
  { icon: 'i-lucide-badge-check', label: '职业资格', desc: '电工 · 教师 · 会计' },
  { icon: 'i-lucide-wrench', label: '技能培训', desc: 'IT · 设计 · 电商' },
  { icon: 'i-lucide-book-open', label: 'K12辅导', desc: '小学 · 初中 · 高中' },
  { icon: 'i-lucide-languages', label: '语言培训', desc: '英语 · 日语 · 雅思' },
  { icon: 'i-lucide-palette', label: '兴趣特长', desc: '美术 · 音乐 · 体育' },
  { icon: 'i-lucide-plane', label: '留学服务', desc: '英美 · 澳新 · 亚洲' },
  { icon: 'i-lucide-target', label: '考研培训', desc: '公共课 · 专业课' }
]

const activeDiamond = ref(0)

function onDiamond(index, label) {
  activeDiamond.value = index
  navigateTo({ path: '/courses', query: { category: label } })
}
</script>

<template>
  <section
    id="categories"
    class="card section-gap px-4 py-6 sm:px-6"
  >
    <div class="grid grid-cols-2 gap-x-4 gap-y-6 sm:grid-cols-4">
      <button
        v-for="(cat, index) in diamondCats"
        :key="cat.label"
        type="button"
        class="cat flex flex-col items-center gap-2"
        :class="{ 'is-active': activeDiamond === index }"
        @click="onDiamond(index, cat.label)"
      >
        <span class="cat-icon">
          <UIcon
            :name="cat.icon"
            class="size-[22px]"
          />
        </span>
        <span class="cat-label text-[14px] text-body">{{ cat.label }}</span>
        <span class="cat-desc">{{ cat.desc }}</span>
      </button>
    </div>
  </section>
</template>
