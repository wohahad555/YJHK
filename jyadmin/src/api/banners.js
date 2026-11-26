import request from './request'

export const getBanners = async () => {
  const data = await request.get('/admin/banners')
  return Array.isArray(data) ? data : data ? [data] : []
}

export const createBanner = (data) => request.post('/admin/banners', data)

export const updateBanner = (id, data) =>
  request.put(`/admin/banners/${id}`, data)

export const deleteBanner = (id) => request.delete(`/admin/banners/${id}`)
