import Cookies from "js-cookie"
import { ROUTES, SERVER_URL, TOKEN_COOKIE, TOKEN_TTL_DAYS } from "./constants"

export const EMAIL_RE = /^[^\s@]+@[^\s@]+\.[^\s@]+$/
export const PASSWORD_RE = /^(?=.*[A-Za-z])(?=.*\d)[A-Za-z\d@$!%*?&]{8,}$/

export function saveToken(token: string) {
  Cookies.set(TOKEN_COOKIE, token, { expires: TOKEN_TTL_DAYS })
}

export function authHeaders(): Record<string, string> {
  const token = Cookies.get(TOKEN_COOKIE)
  return token ? { Authorization: `Bearer ${token}` } : {}
}

export function logout() {
  Cookies.remove(TOKEN_COOKIE)
  window.location.href = ROUTES.home
}

export async function authRequest(path: string, body: Record<string, string>, fallback: string) {
  try {
    const res = await fetch(`${SERVER_URL}${path}`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(body),
    })
    const data = await res.json()
    if (!res.ok) return { error: (data.error || data.message || fallback) as string }
    saveToken(data.token)
    return { error: null }
  } catch {
    return { error: "Network error. Please try again." }
  }
}
