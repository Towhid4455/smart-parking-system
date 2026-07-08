const AUTH_TOKEN_KEY = 'smartpark_auth_token'
const CURRENT_USER_KEY = 'smartpark_current_user'

export const getAuthToken = () => localStorage.getItem(AUTH_TOKEN_KEY)

export const setAuthToken = (token) => {
  if (token) {
    localStorage.setItem(AUTH_TOKEN_KEY, token)
  }
}

export const getCurrentUser = () => {
  try {
    return JSON.parse(localStorage.getItem(CURRENT_USER_KEY))
  } catch (err) {
    return null
  }
}

export const setCurrentUser = (user) => {
  if (user) {
    localStorage.setItem(CURRENT_USER_KEY, JSON.stringify(user))
  }
}

export const clearAuthData = () => {
  localStorage.removeItem(AUTH_TOKEN_KEY)
  localStorage.removeItem(CURRENT_USER_KEY)
}

export const isAuthenticated = () => !!getAuthToken() && !!getCurrentUser()

export const isAdmin = () => {
  const user = getCurrentUser()
  return user?.role === 'admin'
}
