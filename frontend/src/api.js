const API_BASE = 'http://localhost:8081'

export const getToken = () => localStorage.getItem('exam_admin_token')
export const getAdminUser = () => localStorage.getItem('exam_admin_user')
export const setAuth = (token, user) => {
    localStorage.setItem('exam_admin_token', token)
    localStorage.setItem('exam_admin_user', user)
}
export const clearAuth = () => {
    localStorage.removeItem('exam_admin_token')
    localStorage.removeItem('exam_admin_user')
}

async function request(path, options = {}) {
    const headers = { 'Content-Type': 'application/json', ...(options.headers || {}) }
    const token = getToken()
    if (token) headers.Authorization = `Bearer ${token}`
    const res = await fetch(`${API_BASE}${path}`, { ...options, headers })
    if (res.status === 401 || res.status === 403) throw new Error('Unauthorized — please login again')
    if (!res.ok) throw new Error(`Request failed: ${res.status}`)
    if (res.status === 204) return null
    return res.json()
}

export const api = {
    getCenters: () => request('/api/centers'),
    getSummary: () => request('/api/centers/summary'),
    login: (username, password) =>
        request('/api/auth/login', { method: 'POST', body: JSON.stringify({ username, password }) }),
    createCenter: (data) => request('/api/admin/centers', { method: 'POST', body: JSON.stringify(data) }),
    updateCenter: (id, data) => request(`/api/admin/centers/${id}`, { method: 'PUT', body: JSON.stringify(data) }),
    deleteCenter: (id) => request(`/api/admin/centers/${id}`, { method: 'DELETE' })
}