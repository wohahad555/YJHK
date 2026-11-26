import request from './request'

export function getFeedbacks(params) {
  return request.get('/admin/feedbacks', { params })
}

export function updateFeedbackStatus(id, data) {
  return request.patch(`/admin/feedbacks/${id}`, data)
}
