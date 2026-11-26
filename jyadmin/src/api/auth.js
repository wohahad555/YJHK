import request from './request'

export const login = (data) => request.post('/admin/login', data)

export const getProfile = () => request.get('/admin/profile')

export const changePassword = (data) => request.put('/admin/password', data)
