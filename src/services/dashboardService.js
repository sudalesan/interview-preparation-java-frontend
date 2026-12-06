import api from './api'

export const getDashboard = () => api.get('/dashboard').then((r) => r.data)
export const getProgress = () => api.get('/progress').then((r) => r.data)
