import request from './request'

export const getStats = () => request.get('/admin/stats')
