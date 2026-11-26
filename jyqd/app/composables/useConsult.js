const open = ref(false)
const courseName = ref('')
const dismissed = ref(false)

const STORAGE_KEY = 'consult-panel-dismissed'

export function useConsult() {
  function openConsult(name = '') {
    courseName.value = name || ''
    open.value = true
    dismissed.value = false
  }

  function closeConsult() {
    open.value = false
    dismissed.value = true
    if (import.meta.client) {
      try {
        sessionStorage.setItem(STORAGE_KEY, '1')
      } catch {
        /* ignore */
      }
    }
  }

  function wasDismissedThisSession() {
    if (!import.meta.client) return false
    try {
      return sessionStorage.getItem(STORAGE_KEY) === '1'
    } catch {
      return false
    }
  }

  return {
    open,
    courseName,
    dismissed,
    openConsult,
    closeConsult,
    wasDismissedThisSession
  }
}
