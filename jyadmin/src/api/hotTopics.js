import request from './request'

export function getHotTopics() {
  return request.get('/admin/hot-topics')
}

export function createHotTopic(data) {
  return request.post('/admin/hot-topics', data)
}

export function updateHotTopic(id, data) {
  return request.put(`/admin/hot-topics/${id}`, data)
}

export function deleteHotTopic(id) {
  return request.delete(`/admin/hot-topics/${id}`)
}
