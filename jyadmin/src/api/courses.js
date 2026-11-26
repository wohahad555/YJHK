import request from './request'

export const getCourses = (params) => request.get('/admin/courses', { params })

export const getCourseDetail = (id) => request.get(`/admin/courses/${id}`)

export const createCourse = (data) => request.post('/admin/courses', data)

export const updateCourse = (id, data) => request.put(`/admin/courses/${id}`, data)

export const deleteCourse = (id) => request.delete(`/admin/courses/${id}`)

export const getCourseSettings = () => request.get('/admin/courses/settings')

export const updateCourseSettings = (data) => request.put('/admin/courses/settings', data)
