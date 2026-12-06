import api from './api'

export const listNotifications = (params) => api.get('/notifications', { params }).then((r) => r.data)
export const unreadCount = () => api.get('/notifications/unread-count').then((r) => r.data.unread)
export const markRead = (id) => api.post(`/notifications/${id}/read`).then((r) => r.data)
export const markUnread = (id) => api.post(`/notifications/${id}/unread`).then((r) => r.data)
export const markAllRead = () => api.post('/notifications/read-all').then(() => undefined)
export const deleteNotification = (id) => api.delete(`/notifications/${id}`).then(() => undefined)
