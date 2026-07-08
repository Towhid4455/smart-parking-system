import { getAuthToken, clearAuthData } from './auth'

const API_ROOT = '/api'

const jsonHeaders = {
  'Content-Type': 'application/json',
}

async function request(path, options = {}) {
  const token = getAuthToken()
  const headers = {
    ...jsonHeaders,
    ...(options.headers || {}),
  }
  if (token) {
    headers.Authorization = `Bearer ${token}`
  }

  const response = await fetch(`${API_ROOT}${path}`, {
    ...options,
    headers,
  })

  if (response.status === 401 || response.status === 403) {
    clearAuthData()
  }

  const result = await response.json().catch(() => null)
  if (!response.ok) {
    throw new Error(result?.message || 'Unable to complete request')
  }
  return result
}

export const login = (payload) => request('/auth/login', { method: 'POST', body: JSON.stringify(payload) })
export const register = (payload) => request('/auth/register', { method: 'POST', body: JSON.stringify(payload) })
export const resetPassword = (payload) => request('/auth/reset-password', { method: 'POST', body: JSON.stringify(payload) })
export const getCurrentUserProfile = () => request('/auth/me')
export const getSlots = () => request('/slots')
export const createBooking = (payload) => request('/bookings', { method: 'POST', body: JSON.stringify(payload) })
export const getBookings = (userId) => request(`/bookings?userId=${encodeURIComponent(userId)}`)
export const getRecords = (userId) => request(`/records?userId=${encodeURIComponent(userId)}`)
export const addFunds = (payload) => request('/user/wallet', { method: 'PUT', body: JSON.stringify(payload) })
export const getAdminUsers = () => request('/admin/users')
export const getAdminBookings = () => request('/admin/bookings')
export const adminUpdateBooking = (id, payload) => request(`/admin/bookings/${encodeURIComponent(id)}`, { method: 'PUT', body: JSON.stringify(payload) })
export const adminDeleteBooking = (id) => request(`/admin/bookings/${encodeURIComponent(id)}`, { method: 'DELETE' })
export const adminUpdateSlot = (id, payload) => request(`/admin/slots/${encodeURIComponent(id)}`, { method: 'PUT', body: JSON.stringify(payload) })
export const adminUpdateUser = (id, payload) => request(`/admin/users/${encodeURIComponent(id)}`, { method: 'PUT', body: JSON.stringify(payload) })
export const adminCreateSlot = (payload) => request('/admin/slots', { method: 'POST', body: JSON.stringify(payload) })
export const logout = () => request('/auth/logout', { method: 'POST' })
export { clearAuthData }
