import { Injectable, inject, signal } from '@angular/core';
import { HttpClient, HttpContext } from '@angular/common/http';
import { environment } from '../../environment/environment';
import { QUIET } from '../../interceptor/network.interceptor';
import { LocalizedText } from '../../shared/i18n/localized';

/** A message from the admin (GET /alerts/latest), and the page it opens. */
export interface SiteAlert { _id: string; text: LocalizedText; link: string }

/** The admin's latest message, if it is not old. */
@Injectable({ providedIn: 'root' })
export class AlertStore {
  readonly latest = signal<SiteAlert | null>(null);
  /** The backend has answered. */
  readonly fresh = signal(false);
  private http = inject(HttpClient);

  /** Asked again each time Home opens, so a message just sent is there. */
  load() {
    this.fresh.set(false);
    this.http.get<{ alert: SiteAlert | null }>(environment.apiUrl + '/alerts/latest', { context: new HttpContext().set(QUIET, true) }).subscribe({
      next: r => { this.latest.set(r.alert); this.fresh.set(true); },
      error: () => { /* no message */ },
    });
  }
}
