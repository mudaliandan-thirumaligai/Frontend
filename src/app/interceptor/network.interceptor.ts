import { Injectable } from '@angular/core';
import {
  HttpEvent,
  HttpHandler,
  HttpInterceptor,
  HttpRequest,
  HttpResponse,
  HttpErrorResponse,
  HttpContextToken
} from '@angular/common/http';
import { Observable, tap } from 'rxjs';

import { ToastService } from '../shared/services/toast.service';

/** Set on a request to skip these debug toasts (the public site shows its own messages). */
export const QUIET = new HttpContextToken<boolean>(() => false);

@Injectable()
export class RequestLogger implements HttpInterceptor {
  constructor(private toast: ToastService) {}

  intercept(req: HttpRequest<any>, next: HttpHandler): Observable<HttpEvent<any>> {
    console.log('Interceptor hit:', req.method, req.url);
    if (req.context.get(QUIET)) return next.handle(req);
    return next.handle(req).pipe(
      tap({
        next: (event) => {
          if (event instanceof HttpResponse) {
            // Only show success toast for POST/PUT/DELETE requests (optional)
            if (['POST', 'PUT', 'DELETE'].includes(req.method)) {
              this.toast.showSuccess(
                `${req.method} ${req.url} → Success (${event.status})`
              );
            }
          }
        },
        error: (error: HttpErrorResponse) => {
          this.toast.showError(
            `${req.method} ${req.url} → Error (${error.status}): ${error.message}`
          );
        }
      })
    );
  }
}
