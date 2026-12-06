import api from './api'

export const getProfile = () => api.get('/users/me').then((r) => r.data)
export const updateProfile = (payload) => api.put('/users/me', payload).then((r) => r.data)
export const changePassword = (currentPassword, newPassword) =>
  api.put('/users/me/password', { currentPassword, newPassword }).then(() => undefined)
export const deleteAccount = (password) => api.delete('/users/me', { data: { password } }).then(() => undefined)
