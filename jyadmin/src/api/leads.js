import request from './request'

export const getLeads = (params) => request.get('/admin/leads', { params })

export const updateLeadStatus = (id, data) =>
  request.patch(`/admin/leads/${id}`, data)
