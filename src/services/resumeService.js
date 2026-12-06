import api from './api'

export const getResume = () => api.get('/resumes/me').then((r) => r.data)
export const uploadResume = (file) => {
  const form = new FormData()
  form.append('file', file)
  return api.put('/resumes/me', form).then((r) => r.data)
}
export const fetchResumeBlob = () => api.get('/resumes/me/file', { responseType: 'blob' }).then((r) => r.data)
export const deleteResume = () => api.delete('/resumes/me').then(() => undefined)
