<script setup>
defineProps({
  /** full = 横版完整 Logo；icon = 仅盾形图标 */
  mark: {
    type: String,
    default: 'full',
    validator: v => ['full', 'icon'].includes(v)
  },
  height: {
    type: [Number, String],
    default: 60
  }
})
</script>

<template>
  <img
    :src="mark === 'icon' ? '/logo-icon.png' : '/logo.png'"
    alt="优进好课"
    class="shrink-0 object-contain"
    :style="{ height: `${height}px`, width: 'auto' }"
  >
</template>
