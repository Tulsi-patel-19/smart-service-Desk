/**
 * MVP token storage utility.
 *
 * Security trade-off:
 * For this hackathon MVP, JWT Bearer tokens are stored in localStorage so
 * sessions survive page refreshes across the React app. Because localStorage
 * is readable by JavaScript, it is exposed to XSS risks. For production,
 * migrate to HttpOnly, Secure, SameSite cookies set by the backend.
 *
 * Passwords are NEVER stored anywhere on the client.
 */
const TOKEN_STORAGE_KEY = 'ssd_auth_token';

export function getStoredToken() {
  try {
    return window.localStorage.getItem(TOKEN_STORAGE_KEY);
  } catch {
    return null;
  }
}

export function setStoredToken(token) {
  if (!token || typeof token !== 'string') return;
  try {
    window.localStorage.setItem(TOKEN_STORAGE_KEY, token);
  } catch {
    // Ignore storage write failures (e.g., restricted browser mode).
  }
}

export function clearStoredToken() {
  try {
    window.localStorage.removeItem(TOKEN_STORAGE_KEY);
  } catch {
    // Ignore storage removal failures.
  }
}
