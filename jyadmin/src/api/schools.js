import request from './request'

export const getSchools = (params) => request.get('/admin/schools', { params })

export const getSchoolDetail = (id) => request.get(`/admin/schools/${id}`)

export const createSchool = (data) => request.post('/admin/schools', data)

export const updateSchool = (id, data) => request.put(`/admin/schools/${id}`, data)

export const deleteSchool = (id) => request.delete(`/admin/schools/${id}`)
