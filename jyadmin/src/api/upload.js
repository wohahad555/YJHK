import request from './request'

/**
 * 上传图片到 OSS。
 * 注意：不要手动设置 Content-Type，否则缺少 boundary，后端收不到 file。
 */
export const uploadImage = (file, folder = 'admin') => {
  const formData = new FormData()
  formData.append('file', file)
  return request.post(`/admin/upload/image?folder=${encodeURIComponent(folder)}`, formData)
}
