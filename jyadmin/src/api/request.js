import axios from 'axios'
import { ElMessage } from 'element-plus'
import router from '@/router'

const request = axios.create({
  baseURL: '/api',
  timeout: 15000,
})

request.interceptors.request.use((config) => {
  const token = localStorage.getItem('admin_token')
  if (token) {
    config.headers.Authorization = `Bearer ${token}`
  }
  return config
})

request.interceptors.response.use(
  (response) => {
    if (response.config.responseType === 'blob') {
      return response.data
    }

    const res = response.data
    if (res.code !== 0) {
      ElMessage.error(res.message || '请求失败')
      return Promise.reject(new Error(res.message || '请求失败'))
    }
    return res.data
  },
  (error) => {
    if (error.response?.status === 401) {
      localStorage.removeItem('admin_token')
      localStorage.removeItem('admin_username')
      if (router.currentRoute.value.path !== '/admin/login') {
        router.push('/admin/login')
      }
      ElMessage.error('登录已过期，请重新登录')
    } else {
      const message =
        error.response?.data?.message || error.message || '网络错误'
      ElMessage.error(Array.isArray(message) ? message[0] : message)
    }
    return Promise.reject(error)
  },
)

export default request
