const EMAIL = /^[^\s@]+@[^\s@]+\.[^\s@]+$/

export function validateEmail(value) {
  if (!value || !value.trim()) return 'Email is required'
  if (!EMAIL.test(value.trim())) return 'Enter a valid email address'
  return ''
}

/** Mirrors the server rule: 8-72 characters with upper, lower, digit and special character. */
export function validatePassword(value) {
  if (!value) return 'Password is required'
  if (value.length < 8) return 'Use at least 8 characters'
  if (value.length > 72) return 'Use at most 72 characters'
  if (!/[A-Z]/.test(value)) return 'Add an upper-case letter'
  if (!/[a-z]/.test(value)) return 'Add a lower-case letter'
  if (!/[0-9]/.test(value)) return 'Add a digit'
  if (!/[^A-Za-z0-9\s]/.test(value)) return 'Add a special character'
  return ''
}

export function validateRequired(value, label) {
  return value && String(value).trim() ? '' : `${label} is required`
}

export function hasErrors(errors) {
  return Object.values(errors).some(Boolean)
}
