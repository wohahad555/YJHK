/** 与后端一致：截断过长上下文，降低首包延迟 */
const MAX_HISTORY = 12
const MAX_MSG_CHARS = 800
const SSE_TIMEOUT_MS = 180_000
const SSE_IDLE_MS = 120_000
/** 闲置 3 分钟提示 */
const USER_IDLE_HINT_MS = 3 * 60 * 1000
/** 提示后再闲置 30 秒自动归档 */
const USER_IDLE_ARCHIVE_MS = 30 * 1000

/**
 * 前台咨询弹框：SSE 对话 + 结束对话/闲置/离开兜底归档
 */
export function useChat() {
  const { fetchChatConfig, streamChat, endChatSession } = useSiteApi()
  const { baseURL } = useApi()

  const messages = ref([])
  const enabled = ref(true)
  const loading = ref(false)
  const sending = ref(false)
  const ending = ref(false)
  const sessionEnded = ref(false)
  const waitingFirstToken = ref(false)
  const idleHintShown = ref(false)
  const error = ref('')
  const sessionId = ref('')
  const configLoaded = ref(false)

  let abortController = null
  let idleHintTimer = null
  let idleArchiveTimer = null

  function clearIdleTimers() {
    if (idleHintTimer) {
      clearTimeout(idleHintTimer)
      idleHintTimer = null
    }
    if (idleArchiveTimer) {
      clearTimeout(idleArchiveTimer)
      idleArchiveTimer = null
    }
  }

  function bumpUserActivity() {
    if (sessionEnded.value || !enabled.value) return
    clearIdleTimers()
    idleHintTimer = setTimeout(() => {
      if (sessionEnded.value || sending.value || ending.value) return
      if (!idleHintShown.value) {
        idleHintShown.value = true
        messages.value.push({
          id: `idle_hint_${Date.now()}`,
          role: 'assistant',
          content:
            '如果暂时没有其他问题，本次咨询可以结束，我们登记信息，老师联系您。也可点击下方「结束对话」。',
          streaming: false,
        })
      }
      idleArchiveTimer = setTimeout(() => {
        if (!sessionEnded.value && !sending.value && !ending.value) {
          endConversation('idle')
        }
      }, USER_IDLE_ARCHIVE_MS)
    }, USER_IDLE_HINT_MS)
  }

  function resetSession() {
    if (abortController) {
      abortController.abort()
      abortController = null
    }
    clearIdleTimers()
    messages.value = []
    error.value = ''
    sending.value = false
    ending.value = false
    sessionEnded.value = false
    waitingFirstToken.value = false
    idleHintShown.value = false
    sessionId.value = `s_${Date.now()}_${Math.random().toString(36).slice(2, 8)}`
    configLoaded.value = false
  }

  async function initChat() {
    resetSession()
    loading.value = true
    error.value = ''
    try {
      const config = await fetchChatConfig()
      enabled.value = config?.enabled !== false
      const welcome =
        config?.welcomeMessage ||
        '您好！我是优进HK课程智能顾问，有任何课程相关问题都可以问我，我帮您介绍。咨询结束后点【结束对话】，老师会联系您。'
      messages.value = [
        {
          id: `welcome_${Date.now()}`,
          role: 'assistant',
          content: welcome,
          streaming: false,
        },
      ]
      if (!enabled.value) {
        error.value = '智能咨询暂未开放，请拨打热线或扫码加微信'
      }
      configLoaded.value = true
      bumpUserActivity()
    } catch (e) {
      enabled.value = false
      error.value = e?.statusMessage || e?.message || '加载咨询配置失败'
      messages.value = [
        {
          id: `welcome_${Date.now()}`,
          role: 'assistant',
          content: '您好！当前智能咨询暂时不可用，请拨打热线或扫码加微信联系顾问。',
          streaming: false,
        },
      ]
    } finally {
      loading.value = false
    }
  }

  function appendAssistantDelta(botId, text) {
    const idx = messages.value.findIndex(m => m.id === botId)
    if (idx < 0) return
    const cur = messages.value[idx]
    messages.value[idx] = {
      ...cur,
      content: (cur.content || '') + text,
      streaming: true,
    }
  }

  function resetAssistantContent(botId) {
    const idx = messages.value.findIndex(m => m.id === botId)
    if (idx < 0) return
    messages.value[idx] = {
      ...messages.value[idx],
      content: '',
      streaming: true,
    }
  }

  function finishAssistant(botId) {
    const idx = messages.value.findIndex(m => m.id === botId)
    if (idx < 0) return
    messages.value[idx] = {
      ...messages.value[idx],
      streaming: false,
    }
  }

  function buildHistoryPayload(excludeBotId = null) {
    return messages.value
      .filter(m => !excludeBotId || m.id !== excludeBotId)
      .filter(m => m.role === 'user' || m.role === 'assistant')
      .filter(m => m.content)
      .slice(-MAX_HISTORY)
      .map(m => {
        let content = m.content
        if (content.length > MAX_MSG_CHARS) {
          content = `${content.slice(0, MAX_MSG_CHARS)}…`
        }
        return { role: m.role, content }
      })
  }

  async function sendMessage(text) {
    const content = String(text || '').trim()
    if (!content || sending.value || ending.value || !enabled.value || sessionEnded.value) {
      return false
    }

    bumpUserActivity()
    error.value = ''
    // 立刻进入「正在输入」态，降低主观等待感（早于网络往返）
    sending.value = true
    waitingFirstToken.value = true

    messages.value.push({
      id: `u_${Date.now()}`,
      role: 'user',
      content,
      streaming: false,
    })

    const botId = `a_${Date.now()}`
    messages.value.push({
      id: botId,
      role: 'assistant',
      content: '',
      streaming: true,
    })

    const history = buildHistoryPayload(botId)

    abortController = new AbortController()
    let idleTimer = null
    const armIdleTimer = () => {
      if (idleTimer) clearTimeout(idleTimer)
      idleTimer = setTimeout(() => {
        abortController?.abort('timeout')
      }, SSE_IDLE_MS)
    }
    const hardTimer = setTimeout(() => {
      abortController?.abort('timeout')
    }, SSE_TIMEOUT_MS)
    armIdleTimer()

    try {
      await streamChat(
        {
          messages: history,
          sessionId: sessionId.value,
        },
        {
          signal: abortController.signal,
          onActivity: () => armIdleTimer(),
          onDelta: (chunk) => {
            armIdleTimer()
            if (waitingFirstToken.value) waitingFirstToken.value = false
            appendAssistantDelta(botId, chunk)
          },
          onReset: () => {
            armIdleTimer()
            waitingFirstToken.value = false
            resetAssistantContent(botId)
          },
          onDone: () => finishAssistant(botId),
          onError: (msg) => {
            throw new Error(msg || '网络异常，请重新发送消息')
          },
        },
      )

      const bot = messages.value.find(m => m.id === botId)
      if (bot && !bot.content) {
        messages.value = messages.value.map(m =>
          m.id === botId
            ? { ...m, content: '暂无回复，请稍后再试。', streaming: false }
            : m,
        )
      } else {
        finishAssistant(botId)
      }
      bumpUserActivity()
      return true
    } catch (e) {
      const reason = abortController?.signal?.reason
      const aborted = e?.name === 'AbortError' || abortController?.signal?.aborted
      const isTimeout = aborted && (reason === 'timeout' || reason === 'TimeoutError')
      const msg = isTimeout
        ? '回复超时，请重新发送消息'
        : aborted
          ? '网络异常，请重新发送消息'
          : e?.message || '网络异常，请重新发送消息'
      error.value = msg
      messages.value = messages.value.map(m =>
        m.id === botId
          ? { ...m, content: m.content || msg, streaming: false }
          : m,
      )
      bumpUserActivity()
      return false
    } finally {
      if (idleTimer) clearTimeout(idleTimer)
      clearTimeout(hardTimer)
      abortController = null
      sending.value = false
      waitingFirstToken.value = false
    }
  }

  async function endConversation(reason = 'manual') {
    if (ending.value || sending.value || sessionEnded.value || !enabled.value) {
      return false
    }

    const history = buildHistoryPayload()
    const hasUser = history.some(m => m.role === 'user')
    if (!hasUser) {
      sessionEnded.value = true
      clearIdleTimers()
      return false
    }

    error.value = ''
    ending.value = true

    try {
      const data = await endChatSession({
        messages: history,
        sessionId: sessionId.value,
        reason,
      })

      const reply =
        data?.reply ||
        (data?.leadSaved
          ? '信息已登记，招生老师会联系您。'
          : '请先留下手机号或微信号，再结束对话。')

      if (reason === 'manual' || data?.leadSaved || data?.alreadyEnded || data?.needContact) {
        messages.value.push({
          id: `end_${Date.now()}`,
          role: 'assistant',
          content: reply,
          streaming: false,
        })
      }

      if (data?.needContact && reason === 'manual') {
        error.value = reply
        bumpUserActivity()
        return false
      }

      // 有效入库 / 已归档 / 闲置离开丢弃无效线索：结束本会话，避免重复归档
      if (data?.ended || data?.alreadyEnded || data?.leadSaved || data?.discarded) {
        sessionEnded.value = true
        clearIdleTimers()
      }

      return Boolean(data?.leadSaved || data?.alreadyEnded || data?.discarded)
    } catch (e) {
      // 离开页面时失败静默；手动结束给出提示
      if (reason === 'manual') {
        error.value =
          e?.data?.message ||
          e?.statusMessage ||
          e?.message ||
          '结束对话失败，请稍后重试'
      }
      return false
    } finally {
      ending.value = false
    }
  }

  /** 关闭弹窗 / 离开页面：尽力归档（sendBeacon） */
  function archiveOnLeave(reason = 'unload') {
    if (sessionEnded.value || !enabled.value) return
    const history = buildHistoryPayload()
    if (!history.some(m => m.role === 'user')) {
      sessionEnded.value = true
      clearIdleTimers()
      return
    }

    const payload = JSON.stringify({
      messages: history,
      sessionId: sessionId.value,
      reason,
    })
    const url = `${String(baseURL || '/api').replace(/\/$/, '')}/chat/end`

    try {
      if (typeof navigator !== 'undefined' && typeof navigator.sendBeacon === 'function') {
        const ok = navigator.sendBeacon(
          url,
          new Blob([payload], { type: 'application/json' }),
        )
        if (ok) {
          sessionEnded.value = true
          clearIdleTimers()
          return
        }
      }
    } catch {
      /* fallthrough */
    }

    // keepalive fetch 兜底
    try {
      fetch(url, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: payload,
        keepalive: true,
      })
      sessionEnded.value = true
      clearIdleTimers()
    } catch {
      /* ignore */
    }
  }

  return {
    messages,
    enabled,
    loading,
    sending,
    ending,
    sessionEnded,
    waitingFirstToken,
    idleHintShown,
    error,
    sessionId,
    configLoaded,
    initChat,
    sendMessage,
    endConversation,
    archiveOnLeave,
    bumpUserActivity,
    resetSession,
    clearIdleTimers,
  }
}
