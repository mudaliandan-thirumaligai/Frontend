import { jwtDecode } from 'jwt-decode';

/** What the server sends back when someone signs in. */
export interface SignedIn { token: string; username: string; role: string }

const KEYS = ['token', 'username', 'role'] as const;

/** The sign-in, kept in this browser tab only. */
export const session = {
  start(s: SignedIn) { KEYS.forEach(k => sessionStorage.setItem(k, s[k])); },
  end() { KEYS.forEach(k => sessionStorage.removeItem(k)); },
  username: () => sessionStorage.getItem('username') || '',
  /** Signed in as an admin, and not lapsed: the same test as adminOnly. */
  live(): boolean {
    try {
      const t = jwtDecode<{ role?: string; exp?: number }>(sessionStorage.getItem('token')!);
      return t.role === 'admin' && (!t.exp || t.exp * 1000 > Date.now());
    } catch { return false; }
  },
};
