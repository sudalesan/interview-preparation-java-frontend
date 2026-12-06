import api from './api'

export const getCategories = () => api.get('/library/categories').then((r) => r.data)
export const getTopics = (categoryId) => api.get(`/library/categories/${categoryId}/topics`).then((r) => r.data)
export const getTopic = (id) => api.get(`/library/topics/${id}`).then((r) => r.data)
export const searchQuestions = (params) => api.get('/library/questions', { params }).then((r) => r.data)
export const getQuestion = (id) => api.get(`/library/questions/${id}`).then((r) => r.data)
export const setBookmark = (id, bookmarked) =>
  (bookmarked ? api.put(`/library/questions/${id}/bookmark`) : api.delete(`/library/questions/${id}/bookmark`)).then((r) => r.data)
export const updateQuestionProgress = (id, payload) => api.put(`/library/questions/${id}/progress`, payload).then((r) => r.data)
export const getBookmarks = (params) => api.get('/library/bookmarks', { params }).then((r) => r.data)
export const getWeakQuestions = (params) => api.get('/library/weak', { params }).then((r) => r.data)
