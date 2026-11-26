const SESSION_KEY = 'consult_auto_shown'
const DELAY_MS = 5000

export default defineNuxtPlugin(() => {
  const { open, openConsult } = useConsult()

  function markShown() {
    try {
      sessionStorage.setItem(SESSION_KEY, '1')
    } catch {
      // ignore
    }
  }

  function alreadyShown() {
    try {
      return Boolean(sessionStorage.getItem(SESSION_KEY))
    } catch {
      return false
    }
  }

  if (alreadyShown()) return

  let timer = null

  // 用户提前手动打开后，本会话不再自动弹
  const stopWatch = watch(open, (val) => {
    if (val) {
      markShown()
      if (timer) clearTimeout(timer)
      stopWatch()
    }
  })

  timer = setTimeout(() => {
    stopWatch()
    if (alreadyShown() || open.value) return
    markShown()
    openConsult('')
  }, DELAY_MS)

  if (import.meta.hot) {
    import.meta.hot.dispose(() => {
      if (timer) clearTimeout(timer)
      stopWatch()
    })
  }
})
