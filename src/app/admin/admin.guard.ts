import { inject } from '@angular/core';
import { CanActivateFn, Router } from '@angular/router';
import { jwtDecode } from 'jwt-decode';

/** Admin pages need a live admin sign-in; anyone else goes to the sign-in page, and on to the page they wanted. */
export const adminOnly: CanActivateFn = (_route, state) => {
  const token = sessionStorage.getItem('token');
  try {
    const t = jwtDecode<{ role?: string; exp?: number }>(token!);
    if (t.role === 'admin' && (!t.exp || t.exp * 1000 > Date.now())) return true;
  } catch { /* no token, or not a token */ }
  sessionStorage.removeItem('token');
  return inject(Router).createUrlTree(['/admin/sign-in'], { queryParams: state.url === '/admin' ? {} : { next: state.url } });
};
