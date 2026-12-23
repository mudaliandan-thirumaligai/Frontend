import { Injectable, inject } from '@angular/core';
import { HttpClient, HttpContext, HttpErrorResponse } from '@angular/common/http';
import { Router } from '@angular/router';
import { Observable, firstValueFrom } from 'rxjs';
import { environment } from '../../environment/environment';
import { QUIET } from '../../interceptor/network.interceptor';

/** A failed request, with a message fit to show as it is. */
export class ApiError extends Error {
  constructor(public status: number, message: string) { super(message); }
}

/** Every call the admin pages make: a promise of the data, or an ApiError. A lapsed sign-in goes to the sign-in page and back. */
@Injectable({ providedIn: 'root' })
export class AdminApi {
  private http = inject(HttpClient);
  private router = inject(Router);

  get<T>(path: string, params: Record<string, string | number> = {}) { return this.call<T>(this.http.get<T>(environment.apiUrl + path, { ...this.quiet(), params })); }
  post<T>(path: string, body: unknown) { return this.call<T>(this.http.post<T>(environment.apiUrl + path, body, this.quiet())); }
  put<T>(path: string, body: unknown) { return this.call<T>(this.http.put<T>(environment.apiUrl + path, body, this.quiet())); }
  patch<T>(path: string, body: unknown) { return this.call<T>(this.http.patch<T>(environment.apiUrl + path, body, this.quiet())); }
  delete<T>(path: string) { return this.call<T>(this.http.delete<T>(environment.apiUrl + path, this.quiet())); }

  private quiet() { return { context: new HttpContext().set(QUIET, true) }; }

  private async call<T>(req: Observable<T>): Promise<T> {
    try { return await firstValueFrom(req); }
    catch (e) {
      const err = e as HttpErrorResponse;
      if (err.status === 401 && sessionStorage.getItem('token')) {
        sessionStorage.removeItem('token');
        this.router.navigate(['/admin/sign-in'], { queryParams: { next: this.router.url, why: 'ended' } });
      }
      throw new ApiError(err.status, this.words(err));
    }
  }

  private words(err: HttpErrorResponse): string {
    if (!err.status) return "Can't reach the server. Please check the internet and try again.";
    if (err.status === 401) return 'Your sign-in ended. Please sign in again.';
    if (err.status === 429) return 'Too many tries. Please wait a minute and try again.';
    if (err.status === 403) return 'This account is not allowed to do that.';
    if (err.status >= 500 && err.status !== 503) return 'Something went wrong on the server. Please try again.';
    const m = err.error?.message;
    return (Array.isArray(m) ? m.join('. ') : m) || 'That did not work. Please try again.';
  }
}
