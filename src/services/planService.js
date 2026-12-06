import api from './api'

export const listPlans = () => api.get('/study-plans').then((r) => r.data)
export const getPlan = (id) => api.get(`/study-plans/${id}`).then((r) => r.data)
export const generatePlan = (payload) => api.post('/study-plans', payload).then((r) => r.data)
export const deletePlan = (id) => api.delete(`/study-plans/${id}`).then(() => undefined)
export const regeneratePlan = (id) => api.post(`/study-plans/${id}/regenerate`).then((r) => r.data)
export const reschedulePlan = (id) => api.post(`/study-plans/${id}/reschedule`).then((r) => r.data)
export const addTask = (planId, payload) => api.post(`/study-plans/${planId}/tasks`, payload).then((r) => r.data)
export const updateTask = (id, payload) => api.put(`/tasks/${id}`, payload).then((r) => r.data)
export const deleteTask = (id) => api.delete(`/tasks/${id}`).then(() => undefined)
export const setTaskCompleted = (id, completed) => api.patch(`/tasks/${id}/status`, { completed }).then((r) => r.data)
export const tasksForDate = (date) => api.get('/tasks', { params: { date } }).then((r) => r.data)
export const missedTasks = () => api.get('/tasks/missed').then((r) => r.data)
