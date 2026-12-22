// All data comes from the backend API (proxied to http://localhost:5000 by Vite).
const BASE = '/api'
const TOKEN_KEY = 'credvault-token'

export const getToken = () => sessionStorage.getItem(TOKEN_KEY)
export const setToken = (t) => sessionStorage.setItem(TOKEN_KEY, t)
export const clearToken = () => sessionStorage.removeItem(TOKEN_KEY)

async function request(path, { method = 'GET', body, auth = false } = {}) {
  const headers = {}
  if (body) headers['Content-Type'] = 'application/json'
  if (auth) headers.Authorization = `Bearer ${getToken()}`
  let res
  try {
    res = await fetch(BASE + path, { method, headers, body: body && JSON.stringify(body) })
  } catch {
    throw Object.assign(new Error('Cannot reach the server. Please try again.'), { status: 0 })
  }
  const data = await res.json().catch(() => ({}))
  if (!res.ok) throw Object.assign(new Error(data.message || 'Something went wrong'), { status: res.status })
  return data
}

const id = (value) => encodeURIComponent(value.trim().replace(/^#/, '').toUpperCase())

export const submitApplication = (form) => request('/applications', { method: 'POST', body: form })
export const trackApplication = (appId) => request(`/applications/track/${id(appId)}`)
export const verifyCertificate = (certId) => request(`/certificates/verify/${id(certId)}`)
export const login = (username, password) => request('/admin/login', { method: 'POST', body: { username, password } })
export const getApplications = () => request('/admin/applications', { auth: true })
export const approveApplication = (appId) => request(`/admin/applications/${appId}/approve`, { method: 'PATCH', auth: true })
export const rejectApplication = (appId) => request(`/admin/applications/${appId}/reject`, { method: 'PATCH', auth: true })
export const getCertificates = () => request('/admin/certificates', { auth: true })
export const revokeCertificate = (certId) => request(`/admin/certificates/${certId}/revoke`, { auth: true })
