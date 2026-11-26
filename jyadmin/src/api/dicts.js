import request from './request'

export const getOptions = (type) =>
  request.get('/options', { params: type ? { type } : {} })

export const getDictTypes = () => request.get('/admin/dicts/types')

export const getDicts = (params) => request.get('/admin/dicts', { params })

export const createDict = (data) => request.post('/admin/dicts', data)

export const updateDict = (id, data) => request.put(`/admin/dicts/${id}`, data)

export const deleteDict = (id) => request.delete(`/admin/dicts/${id}`)
