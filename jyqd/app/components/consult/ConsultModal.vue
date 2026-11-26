<script setup>
import { SITE_PHONE, SITE_PHONE_LABEL, SITE_PHONE_TEL, SITE_WECHAT_QR } from '~/utils/siteContact'

const { open, closeConsult, openConsult, wasDismissedThisSession } = useConsult()
const {
  messages,
  enabled,
  loading,
  sending,
  ending,
  sessionEnded,
  waitingFirstToken,
  error,
  initChat,
  sendMessage,
  endConversation,
  archiveOnLeave,
  bumpUserActivity,
  resetSession,
  clearIdleTimers,
} = useChat()

const input = ref('')
const listRef = ref(null)
let autoOpenTimer = null

function clearAutoOpen() {
  if (autoOpenTimer) {
    clearTimeout(autoOpenTimer)
    autoOpenTimer = null
  }
}

async function scrollToBottom() {
  await nextTick()
  const el = listRef.value
  if (el) {
    el.scrollTop = el.scrollHeight
  }
}

watch(
  () => messages.value.length,
  () => {
    scrollToBottom()
  },
)

watch(open, async (val) => {
  if (val) {
    input.value = ''
    await initChat()
    scrollToBottom()
  } else {
    // 关闭弹窗时先兜底归档，再清会话
    archiveOnLeave('close')
    clearIdleTimers()
    resetSession()
  }
})

function onKeydown(e) {
  if (e.key === 'Escape' && open.value && !sending.value && !ending.value) {
    closeConsult()
  }
}

function onPageLeave() {
  if (open.value) {
    archiveOnLeave('unload')
  }
}

onMounted(() => {
  window.addEventListener('keydown', onKeydown)
  window.addEventListener('pagehide', onPageLeave)
  window.addEventListener('beforeunload', onPageLeave)

  if (!wasDismissedThisSession() && !open.value) {
    autoOpenTimer = setTimeout(() => {
      if (!wasDismissedThisSession() && !open.value) {
        openConsult('')
      }
    }, 5000)
  }
})

onBeforeUnmount(() => {
  window.removeEventListener('keydown', onKeydown)
  window.removeEventListener('pagehide', onPageLeave)
  window.removeEventListener('beforeunload', onPageLeave)
  clearAutoOpen()
  clearIdleTimers()
})

async function onSend() {
  if (sending.value || ending.value || loading.value || !enabled.value || sessionEnded.value) return
  const text = input.value
  if (!String(text || '').trim()) return
  input.value = ''
  bumpUserActivity()
  await sendMessage(text)
  scrollToBottom()
}

async function onEndChat() {
  if (sending.value || ending.value || loading.value || !enabled.value || sessionEnded.value) return
  await endConversation('manual')
  scrollToBottom()
}

function onInputKeydown(e) {
  if (e.key === 'Enter' && !e.shiftKey) {
    e.preventDefault()
    onSend()
  }
}

function onInputActivity() {
  bumpUserActivity()
}
</script>

<template>
  <Teleport to="body">
    <Transition name="consult-panel">
      <aside
        v-if="open"
        key="consult-panel"
        class="consult-panel"
        role="dialog"
        aria-label="AI招生咨询"
        aria-labelledby="consult-title"
      >
        <div class="consult-panel__head">
          <div>
            <h3
              id="consult-title"
              class="text-[15px] font-semibold text-ink"
            >
              AI招生咨询
            </h3>
            <p class="mt-0.5 text-[12px] leading-snug text-muted">
              优进HK · 课程报名客服
            </p>
          </div>
          <button
            type="button"
            class="consult-panel__close"
            aria-label="关闭"
            :disabled="sending"
            @click="closeConsult"
          >
            <UIcon
              name="i-lucide-x"
              class="size-4"
            />
          </button>
        </div>

        <div class="consult-panel__contacts">
          <a
            :href="SITE_PHONE_TEL"
            class="consult-panel__phone"
          >
            <span class="consult-panel__phone-icon">
              <UIcon
                name="i-lucide-phone"
                class="size-3.5"
              />
            </span>
            <span class="min-w-0">
              <span class="block text-[10px] text-muted">{{ SITE_PHONE_LABEL }}</span>
              <span class="mt-0.5 block text-[13px] font-semibold tracking-wide text-brand-500">
                {{ SITE_PHONE }}
              </span>
            </span>
          </a>
          <div
            class="consult-panel__qr-preview"
            tabindex="0"
            role="group"
            aria-label="微信咨询二维码，悬停或聚焦可放大"
          >
            <img
              :src="SITE_WECHAT_QR"
              alt="微信咨询二维码"
              width="52"
              height="52"
              class="consult-panel__qr-img"
              loading="lazy"
            >
            <span
              class="consult-panel__qr-popover"
              aria-hidden="true"
            >
              <img
                :src="SITE_WECHAT_QR"
                alt=""
                width="176"
                height="176"
                class="consult-panel__qr-large"
                loading="lazy"
              >
            </span>
          </div>
        </div>

        <div
          ref="listRef"
          class="consult-panel__msgs"
          aria-live="polite"
        >
          <div
            v-if="loading"
            class="consult-panel__hint"
          >
            正在连接顾问…
          </div>
          <div
            v-for="msg in messages"
            :key="msg.id"
            class="consult-msg"
            :class="msg.role === 'user' ? 'consult-msg--user' : 'consult-msg--bot'"
          >
            <div
              v-if="msg.content"
              class="consult-msg__bubble"
              :class="{ 'consult-msg__bubble--streaming': msg.streaming }"
            >
              {{ msg.content }}<span
                v-if="msg.streaming"
                class="consult-msg__caret"
                aria-hidden="true"
              />
            </div>
          </div>
          <!-- 发送后立刻展示，与网络流式分片解耦；首字到达后隐藏 -->
          <div
            v-if="sending && waitingFirstToken"
            class="consult-msg consult-msg--bot"
          >
            <div class="consult-msg__bubble consult-msg__bubble--typing">
              正在输入…
            </div>
          </div>
        </div>

        <p
          v-if="error"
          class="consult-panel__error"
        >
          {{ error }}
        </p>

        <p
          v-if="sessionEnded"
          class="consult-panel__ended"
        >
          本会话已结束
        </p>

        <div class="consult-panel__composer">
          <input
            v-model="input"
            type="text"
            maxlength="2000"
            :disabled="sending || ending || loading || !enabled || sessionEnded"
            :placeholder="sessionEnded ? '会话已结束' : '输入消息…'"
            class="consult-panel__input"
            @keydown="onInputKeydown"
            @input="onInputActivity"
            @focus="onInputActivity"
          >
          <button
            type="button"
            class="consult-panel__send"
            :disabled="sending || ending || loading || !enabled || sessionEnded || !String(input || '').trim()"
            @click="onSend"
          >
            发送
          </button>
        </div>

        <button
          type="button"
          class="consult-panel__end"
          :disabled="sending || ending || loading || !enabled || sessionEnded"
          @click="onEndChat"
        >
          {{ ending ? '登记中…' : sessionEnded ? '已结束对话' : '结束对话' }}
        </button>
      </aside>
    </Transition>
  </Teleport>
</template>

<style>
.consult-panel {
  position: fixed;
  right: 20px;
  bottom: 20px;
  z-index: 55;
  display: flex;
  flex-direction: column;
  width: 320px;
  max-width: calc(100vw - 32px);
  height: min(520px, calc(100vh - 40px));
  padding: 12px 12px 10px;
  border: 1px solid var(--line);
  border-radius: var(--r-card);
  background: var(--surface);
  box-shadow: 0 10px 36px rgba(15, 23, 42, 0.14);
  pointer-events: auto;
}

.consult-panel__head {
  display: flex;
  align-items: flex-start;
  justify-content: space-between;
  gap: 8px;
  flex-shrink: 0;
}

.consult-panel__close {
  display: flex;
  width: 28px;
  height: 28px;
  flex-shrink: 0;
  align-items: center;
  justify-content: center;
  border: none;
  border-radius: 8px;
  background: var(--soft);
  color: var(--muted);
  cursor: pointer;
  transition: background 0.15s ease, color 0.15s ease;
}

.consult-panel__close:hover:not(:disabled) {
  background: var(--brand-50);
  color: var(--brand);
}

.consult-panel__close:disabled {
  opacity: 0.5;
  cursor: not-allowed;
}

.consult-panel__contacts {
  display: flex;
  align-items: center;
  gap: 8px;
  margin-top: 10px;
  flex-shrink: 0;
}

.consult-panel__phone {
  display: flex;
  flex: 1;
  min-width: 0;
  align-items: center;
  gap: 8px;
  padding: 6px 8px;
  border-radius: var(--r-btn);
  background: var(--page);
  text-decoration: none;
  transition: background 0.15s ease;
}

.consult-panel__phone:hover {
  background: var(--soft);
}

.consult-panel__phone-icon {
  display: flex;
  width: 26px;
  height: 26px;
  flex-shrink: 0;
  align-items: center;
  justify-content: center;
  border-radius: 9999px;
  background: color-mix(in srgb, var(--gold) 14%, transparent);
  color: var(--gold);
}

.consult-panel__qr-preview {
  position: relative;
  z-index: 1;
  flex-shrink: 0;
  cursor: zoom-in;
}

.consult-panel__qr-img {
  display: block;
  width: 52px;
  height: 52px;
  object-fit: contain;
  border-radius: 8px;
  border: 1px solid var(--line);
  background: #fff;
  padding: 2px;
}

.consult-panel__qr-popover {
  position: absolute;
  top: calc(100% + 8px);
  right: 0;
  z-index: 10;
  width: min(176px, calc(100vw - 48px));
  aspect-ratio: 1;
  padding: 8px;
  border: 1px solid var(--line);
  border-radius: 12px;
  background: #fff;
  box-shadow: 0 8px 24px rgba(15, 23, 42, 0.2);
  opacity: 0;
  visibility: hidden;
  transform: translateY(-4px) scale(0.96);
  transform-origin: top right;
  transition:
    opacity 0.16s ease,
    transform 0.16s ease,
    visibility 0.16s ease;
  pointer-events: none;
}

.consult-panel__qr-large {
  display: block;
  width: 100%;
  height: 100%;
  object-fit: contain;
}

.consult-panel__qr-preview:hover .consult-panel__qr-popover,
.consult-panel__qr-preview:focus-visible .consult-panel__qr-popover {
  opacity: 1;
  visibility: visible;
  transform: translateY(0) scale(1);
}

.consult-panel__qr-preview:focus-visible {
  outline: 2px solid var(--brand-500, var(--brand));
  outline-offset: 3px;
  border-radius: 8px;
}

.consult-panel__msgs {
  flex: 1;
  min-height: 0;
  margin-top: 10px;
  padding: 8px 4px;
  overflow-y: auto;
  border-radius: 10px;
  background: var(--page);
}

.consult-panel__hint {
  padding: 12px;
  text-align: center;
  font-size: 12px;
  color: var(--muted);
}

.consult-msg {
  display: flex;
  margin-bottom: 8px;
  padding: 0 6px;
}

.consult-msg--bot {
  justify-content: flex-start;
}

.consult-msg--user {
  justify-content: flex-end;
}

.consult-msg__bubble {
  max-width: 82%;
  padding: 8px 10px;
  border-radius: 12px;
  font-size: 13px;
  line-height: 1.55;
  white-space: pre-wrap;
  word-break: break-word;
}

.consult-msg--bot .consult-msg__bubble {
  background: #fff;
  color: var(--ink);
  border: 1px solid var(--line);
  border-bottom-left-radius: 4px;
}

.consult-msg--user .consult-msg__bubble {
  background: var(--brand-500, #2563eb);
  color: #fff;
  border-bottom-right-radius: 4px;
}

.consult-msg__bubble--typing {
  color: var(--muted) !important;
  font-style: italic;
}

.consult-msg__caret {
  display: inline-block;
  width: 2px;
  height: 0.95em;
  margin-left: 1px;
  vertical-align: -2px;
  background: currentColor;
  animation: consult-caret-blink 0.9s step-end infinite;
}

@keyframes consult-caret-blink {
  50% {
    opacity: 0;
  }
}

.consult-panel__error {
  margin-top: 6px;
  flex-shrink: 0;
  font-size: 11px;
  line-height: 1.4;
  color: var(--err, #dc2626);
}

.consult-panel__ended {
  margin-top: 6px;
  flex-shrink: 0;
  font-size: 11px;
  line-height: 1.4;
  color: var(--ok, #16a34a);
  text-align: center;
}

.consult-panel__composer {
  display: flex;
  gap: 6px;
  margin-top: 8px;
  flex-shrink: 0;
}

.consult-panel__end {
  margin-top: 8px;
  flex-shrink: 0;
  height: 34px;
  width: 100%;
  border: 1px solid var(--line);
  border-radius: var(--r-btn);
  background: var(--page);
  color: var(--body, var(--ink));
  font-size: 13px;
  cursor: pointer;
  transition: background 0.15s ease, color 0.15s ease, border-color 0.15s ease;
}

.consult-panel__end:hover:not(:disabled) {
  border-color: var(--brand-500, var(--brand));
  color: var(--brand-500, var(--brand));
  background: var(--brand-50, var(--soft));
}

.consult-panel__end:disabled {
  opacity: 0.55;
  cursor: not-allowed;
}

.consult-panel__input {
  flex: 1;
  min-width: 0;
  height: 36px;
  padding: 0 10px;
  border: 1px solid var(--line);
  border-radius: var(--r-btn);
  background: var(--page);
  font-size: 13px;
  color: var(--ink);
  outline: none;
  transition: border-color 0.15s ease, background 0.15s ease;
}

.consult-panel__input:focus {
  border-color: var(--brand-500, var(--brand));
  background: #fff;
}

.consult-panel__input:disabled {
  opacity: 0.6;
}

.consult-panel__send {
  flex-shrink: 0;
  height: 36px;
  padding: 0 12px;
  border: none;
  border-radius: var(--r-btn);
  background: var(--brand-500, var(--brand));
  color: #fff;
  font-size: 13px;
  font-weight: 500;
  cursor: pointer;
  transition: opacity 0.15s ease;
}

.consult-panel__send:disabled {
  opacity: 0.5;
  cursor: not-allowed;
}

.consult-panel-enter-active {
  transition:
    opacity 0.28s ease,
    transform 0.32s cubic-bezier(0.22, 1, 0.36, 1);
}

.consult-panel-leave-active {
  transition:
    opacity 0.22s ease,
    transform 0.24s ease;
}

.consult-panel-enter-from,
.consult-panel-leave-to {
  opacity: 0;
  transform: translateY(12px) scale(0.96);
}

.consult-panel-enter-to,
.consult-panel-leave-from {
  opacity: 1;
  transform: translateY(0) scale(1);
}

@media (max-width: 640px) {
  .consult-panel {
    right: 12px;
    bottom: 12px;
    width: 300px;
    height: min(480px, calc(100vh - 24px));
  }
}
</style>
