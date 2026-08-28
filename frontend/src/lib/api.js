const TOKEN_KEY = 'nflpreds.token'
const MEMBER_KEY = 'nflpreds.member'

export const getToken = () => localStorage.getItem(TOKEN_KEY)
export const getStoredMember = () => {
  try { return JSON.parse(localStorage.getItem(MEMBER_KEY)) } catch { return null }
}
export function storeSession(token, member) {
  localStorage.setItem(TOKEN_KEY, token)
  localStorage.setItem(MEMBER_KEY, JSON.stringify(member))
}
export function clearSession() {
  localStorage.removeItem(TOKEN_KEY)
  localStorage.removeItem(MEMBER_KEY)
}

// Dev leaves this empty and relies on the Vite proxy; production points at the
// deployed API origin via VITE_API_URL.
const BASE = `${import.meta.env.VITE_API_URL || ''}/api`

export async function api(path, { method = 'GET', body } = {}) {
  const token = getToken()
  const res = await fetch(`${BASE}${path}`, {
    method,
    headers: {
      ...(body ? { 'Content-Type': 'application/json' } : {}),
      ...(token ? { Authorization: `Bearer ${token}` } : {}),
    },
    ...(body ? { body: JSON.stringify(body) } : {}),
  })
  const data = await res.json().catch(() => ({}))
  if (!res.ok) throw Object.assign(new Error(data.error || 'Request failed'), { status: res.status, data })
  return data
}
