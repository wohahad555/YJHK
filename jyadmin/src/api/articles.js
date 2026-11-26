import request from './request'

export const getArticles = (params) => request.get('/admin/articles', { params })

export const getArticleDetail = (id) => request.get(`/admin/articles/${id}`)

export const createArticle = (data) => request.post('/admin/articles', data)

export const updateArticle = (id, data) =>
  request.put(`/admin/articles/${id}`, data)

export const deleteArticle = (id) => request.delete(`/admin/articles/${id}`)
