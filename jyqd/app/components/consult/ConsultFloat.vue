<script setup>
const { open, openConsult } = useConsult()

function onClick() {
  if (open.value) return
  openConsult('')
}
</script>

<template>
  <Teleport to="body">
    <Transition name="consult-float">
      <button
        v-if="!open"
        type="button"
        class="consult-float"
        aria-label="免费咨询"
        @click="onClick"
      >
        <span class="consult-float__bubble">
          免费咨询
        </span>
        <span
          class="consult-float__avatar"
          aria-hidden="true"
        >
          <ConsultMascot :size="56" />
        </span>
      </button>
    </Transition>
  </Teleport>
</template>

<style scoped>
.consult-float {
  position: fixed;
  right: 24px;
  bottom: 24px;
  z-index: 50;
  display: flex;
  flex-direction: column;
  align-items: center;
  gap: 6px;
  padding: 0;
  border: none;
  background: transparent;
  cursor: pointer;
  animation: consult-float-bob 2.8s ease-in-out infinite;
}

.consult-float__bubble {
  padding: 4px 10px;
  border-radius: 9999px;
  background: #1b3a5c;
  color: #fff;
  font-size: 12px;
  font-weight: 500;
  line-height: 1.4;
  white-space: nowrap;
  box-shadow: 0 4px 12px rgba(27, 58, 92, 0.22);
  transition: transform 0.2s ease, box-shadow 0.2s ease;
}

.consult-float__avatar {
  display: flex;
  width: 56px;
  height: 56px;
  border-radius: 9999px;
  box-shadow: 0 6px 18px rgba(27, 58, 92, 0.28);
  overflow: hidden;
  transition: transform 0.35s cubic-bezier(0.22, 1, 0.36, 1), box-shadow 0.35s ease;
}

.consult-float:hover .consult-float__avatar {
  transform: translateY(-3px) scale(1.04);
  box-shadow: 0 10px 24px rgba(27, 58, 92, 0.34);
}

.consult-float:hover .consult-float__bubble {
  transform: translateY(-2px);
}

.consult-float:focus-visible {
  outline: 2px solid #c9a961;
  outline-offset: 4px;
  border-radius: 16px;
}

@keyframes consult-float-bob {
  0%,
  100% {
    transform: translateY(0);
  }
  50% {
    transform: translateY(-6px);
  }
}

.consult-float-enter-active,
.consult-float-leave-active {
  transition: opacity 0.2s ease, transform 0.2s ease;
}

.consult-float-enter-from,
.consult-float-leave-to {
  opacity: 0;
  transform: translateY(8px);
}

@media (max-width: 640px) {
  .consult-float {
    right: 16px;
    bottom: 16px;
  }

  .consult-float__avatar {
    width: 48px;
    height: 48px;
  }

  .consult-float__avatar :deep(svg) {
    width: 48px;
    height: 48px;
  }

  .consult-float__bubble {
    font-size: 11px;
    padding: 3px 8px;
  }
}
</style>
