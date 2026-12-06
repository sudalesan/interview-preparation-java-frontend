import api from './api'

export const searchInterviews = (params) => api.get('/interviews', { params }).then((r) => r.data)
export const getInterview = (id) => api.get(`/interviews/${id}`).then((r) => r.data)
export const createInterview = (payload) => api.post('/interviews', payload).then((r) => r.data)
export const updateInterview = (id, payload) => api.put(`/interviews/${id}`, payload).then((r) => r.data)
export const deleteInterview = (id) => api.delete(`/interviews/${id}`).then(() => undefined)
