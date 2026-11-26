import request from './request'

export const getAiLeads = (params) => request.get('/admin/ai-leads', { params })

export const getAiLead = (id) => request.get(`/admin/ai-leads/${id}`)

export const updateAiLeadStatus = (id, data) =>
  request.patch(`/admin/ai-leads/${id}`, data)

export const exportAiLeads = (params) =>
  request.get('/admin/ai-leads/export', { params })
