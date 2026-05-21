const BASE = '/api'

async function request(url) {
  const res = await fetch(`${BASE}${url}`)
  if (!res.ok) throw new Error(`HTTP ${res.status}`)
  const json = await res.json()
  if (json.code !== 0) throw new Error(json.message || 'API error')
  return json.data
}

export function fetchReviews(projectId, page = 0, size = 20) {
  return request(`/reviews?projectId=${encodeURIComponent(projectId)}&page=${page}&size=${size}`)
}

export function fetchReviewDetail(id) {
  return request(`/reviews/${id}`)
}

export function fetchStats(projectId, from, to) {
  return request(`/reviews/stats?projectId=${encodeURIComponent(projectId)}&from=${from}&to=${to}`)
}

export function fetchTrend(projectId, days = 30) {
  return request(`/reviews/trend?projectId=${encodeURIComponent(projectId)}&days=${days}`)
}

export function fetchProjects() {
  return request('/projects')
}
