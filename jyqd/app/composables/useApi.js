/**
 * 统一请求 jyhd：响应形如 { code: 0, message, data }
 */
export function useApi() {
  const config = useRuntimeConfig()
  const baseURL = import.meta.server
    ? `${config.apiProxy.replace(/\/$/, '')}/api`
    : config.public.apiBase || '/api'

  async function api(path, options = {}) {
    const res = await $fetch(path.startsWith('/') ? path : `/${path}`, {
      baseURL,
      ...options
    })

    if (res && typeof res === 'object' && 'code' in res) {
      if (res.code !== 0) {
        throw createError({
          statusCode: 400,
          statusMessage: res.message || '请求失败'
        })
      }
      return res.data
    }
    return res
  }

  return { api, baseURL }
}
