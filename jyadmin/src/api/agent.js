import request from './request'

export const getAgentSettings = () => request.get('/admin/agent-settings')

export const updateAgentSettings = (data) =>
  request.put('/admin/agent-settings', data)
