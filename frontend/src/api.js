// Talks to the AppTrack backend API
const BASE_URL = (window.API_URL || 'http://localhost:5001').replace(/\/$/, '')

async function request(path, options = {}) {
  const res = await fetch(`${BASE_URL}${path}`, {
    headers: { 'Content-Type': 'application/json' },
    ...options
  })

  if (res.status === 204) return null

  const data = await res.json().catch(() => null)
  if (!res.ok) {
    const message = data?.errors?.join(', ') || data?.error || `Request failed (${res.status})`
    throw new Error(message)
  }
  return data
}

export const getApplications = () => request('/api/applications')

export const getStats = () => request('/api/stats')

export const createApplication = (application) =>
  request('/api/applications', { method: 'POST', body: JSON.stringify(application) })

export const updateApplication = (id, application) =>
  request(`/api/applications/${id}`, { method: 'PUT', body: JSON.stringify(application) })

export const deleteApplication = (id) =>
  request(`/api/applications/${id}`, { method: 'DELETE' })
