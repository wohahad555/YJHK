import { mapArticle, mapBanner, mapCourse, mapOptions, mapSchool } from '~/utils/mappers'

export function useSiteApi() {
  const { api, baseURL } = useApi()

  async function fetchOptions() {
    const data = await api('/options')
    return mapOptions(data)
  }

  async function fetchBanners() {
    const list = await api('/banners')
    return (Array.isArray(list) ? list : []).map(mapBanner).filter(Boolean)
  }

  async function fetchHotTopics() {
    const list = await api('/hot-topics')
    return (Array.isArray(list) ? list : []).map(item => ({
      id: item.id,
      title: item.title,
      desc: item.subtitle || '',
      icon: item.icon || 'i-lucide-flame',
      tone: item.tone === 'gold' ? 'gold' : 'brand',
      to: item.link || '/courses'
    }))
  }

  async function fetchCourses(params = {}) {
    const query = { ...params }
    if (!query.keyword) delete query.keyword
    const data = await api('/courses', { query })
    return {
      list: (data?.list || []).map(mapCourse),
      total: data?.total || 0,
      page: data?.page || 1,
      pageSize: data?.pageSize || 12
    }
  }

  async function fetchCourse(id) {
    const data = await api(`/courses/${id}`)
    return mapCourse(data)
  }

  async function fetchSchools(params = {}) {
    const query = { ...params }
    if (!query.keyword) delete query.keyword
    const data = await api('/schools', { query })
    return {
      list: (data?.list || []).map(mapSchool),
      total: data?.total || 0,
      page: data?.page || 1,
      pageSize: data?.pageSize || 12
    }
  }

  async function fetchSchool(id) {
    const data = await api(`/schools/${id}`)
    return mapSchool(data)
  }

  async function fetchArticles(params = {}) {
    const data = await api('/articles', { query: params })
    return {
      list: (data?.list || []).map(mapArticle),
      total: data?.total || 0,
      page: data?.page || 1,
      pageSize: data?.pageSize || 12
    }
  }

  async function fetchArticle(id) {
    const data = await api(`/articles/${id}`)
    return mapArticle(data)
  }

  async function fetchSearch(q) {
    const keyword = String(q || '').trim()
    if (!keyword) {
      return {
        q: '',
        courses: { list: [], total: 0 },
        schools: { list: [], total: 0 }
      }
    }
    const data = await api('/search', { query: { q: keyword } })
    return {
      q: data?.q || keyword,
      courses: {
        list: (data?.courses?.list || []).map(mapCourse),
        total: data?.courses?.total || 0
      },
      schools: {
        list: (data?.schools?.list || []).map(mapSchool),
        total: data?.schools?.total || 0
      }
    }
  }

  async function submitLead(body) {
    return api('/leads', { method: 'POST', body })
  }

  async function submitFeedback(body) {
    return api('/feedback', { method: 'POST', body })
  }

  async function fetchChatConfig() {
    return api('/chat/config')
  }

  async function endChatSession(body) {
    return api('/chat/end', {
      method: 'POST',
      body: {
        messages: body.messages,
        sessionId: body.sessionId,
        reason: body.reason || 'manual',
      },
      timeout: 90_000,
    })
  }

  /**
   * SSE 流式对话。仅处理纯文本事件：delta / reset / done / error
   * 前端不感知 FunctionCall。
   */
  async function streamChat(body, handlers = {}) {
    const {
      signal,
      onActivity,
      onDelta,
      onReset,
      onDone,
      onError,
    } = handlers

    const url = `${baseURL.replace(/\/$/, '')}/chat`
    const res = await fetch(url, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        Accept: 'text/event-stream',
      },
      body: JSON.stringify(body),
      signal,
    })

    if (!res.ok) {
      let message =
        res.status === 429 ? '发送太频繁，请稍后再试' : `请求失败 (${res.status})`
      try {
        const errBody = await res.json()
        if (errBody?.message) message = errBody.message
      } catch {
        /* ignore */
      }
      throw new Error(message)
    }

    if (!res.body) {
      throw new Error('网络异常，请重新发送消息')
    }

    const reader = res.body.getReader()
    const decoder = new TextDecoder('utf-8')
    let buffer = ''
    let streamError = null

    while (true) {
      const { done, value } = await reader.read()
      if (done) break
      // 任意分片到达都算活跃（含心跳注释），避免误超时
      onActivity?.()
      buffer += decoder.decode(value, { stream: true })

      const chunks = buffer.split(/\n\n/)
      buffer = chunks.pop() || ''

      for (const chunk of chunks) {
        const lines = chunk.split(/\n/)
        for (const line of lines) {
          const trimmed = line.trim()
          if (!trimmed || trimmed.startsWith(':')) continue
          if (!trimmed.startsWith('data:')) continue
          const payload = trimmed.slice(5).trim()
          if (!payload || payload === '[DONE]') continue

          let data
          try {
            data = JSON.parse(payload)
          } catch {
            continue
          }

          if (data.type === 'start') {
            onActivity?.()
          } else if (data.type === 'delta' && typeof data.text === 'string') {
            onDelta?.(data.text)
          } else if (data.type === 'reset') {
            onReset?.()
          } else if (data.type === 'done') {
            onDone?.(data)
          } else if (data.type === 'error') {
            streamError = data.message || '网络异常，请重新发送消息'
            onError?.(streamError)
          }
        }
      }
    }

    if (streamError) {
      throw new Error(streamError)
    }
  }

  return {
    fetchOptions,
    fetchBanners,
    fetchHotTopics,
    fetchCourses,
    fetchCourse,
    fetchSchools,
    fetchSchool,
    fetchArticles,
    fetchArticle,
    fetchSearch,
    submitLead,
    submitFeedback,
    fetchChatConfig,
    streamChat,
    endChatSession
  }
}
