import { Injectable, inject } from '@angular/core';
import { HttpClient, HttpContext } from '@angular/common/http';
import { NavigationEnd, Router } from '@angular/router';
import { Capacitor } from '@capacitor/core';
import { filter } from 'rxjs';
import { environment } from '../../environment/environment';
import { QUIET } from '../../interceptor/network.interceptor';

/** Kept on the device: its random ID, the pages already counted today, and whether an admin uses it. */
const ID = 'deviceId', SENT = 'visitSent', ADMIN = 'visitAdmin';

/** The day in India as YYYY-MM-DD, as the backend counts it. */
const today = () => new Date(Date.now() + 5.5 * 3600_000).toISOString().slice(0, 10);

function channel(): 'app' | 'phone' | 'computer' {
  if (Capacitor.isNativePlatform()) return 'app';
  const ua = navigator.userAgent;
  // An iPad says it is a Mac, but a Mac has no touch screen
  return /Mobi|Android|iPhone|iPad/i.test(ua) || (/Macintosh/.test(ua) && navigator.maxTouchPoints > 1) ? 'phone' : 'computer';
}

/** Tells the backend which pages this device opened: each page once a day, with a random ID and no name. */
@Injectable({ providedIn: 'root' })
export class VisitCounter {
  private http = inject(HttpClient);
  private router = inject(Router);

  /** Only the app and the real website count, not test copies of the site. */
  private on = Capacitor.isNativePlatform() || /(^|\.)mudaliandan\.org$/.test(location.hostname);

  constructor() {
    if (!this.on) return;
    this.router.events.pipe(filter(e => e instanceof NavigationEnd)).subscribe(() => {
      try { this.count(); } catch { /* storage is blocked: this visit is not counted */ }
    });
  }

  /** Today's prayers were finished: counted once a day, like a page. */
  prayed() {
    if (this.on) try { this.count('prayed'); } catch { /* storage is blocked */ }
  }

  private count(what?: string) {
    if (this.router.url.startsWith('/admin')) {
      if (sessionStorage.getItem('token')) localStorage.setItem(ADMIN, '1');
      return;
    }
    if (localStorage.getItem(ADMIN)) return;
    let snap = this.router.routerState.snapshot.root;
    while (snap.firstChild) snap = snap.firstChild;
    const page = what ?? (snap.data['key'] as string), day = today();
    if (this.sent(day).includes(page)) return;

    let id = localStorage.getItem(ID);
    if (!id) localStorage.setItem(ID, id = crypto.randomUUID());
    this.http.post(environment.apiUrl + '/visitors/ping', { id, page, from: channel() }, { context: new HttpContext().set(QUIET, true) }).subscribe({
      next: () => localStorage.setItem(SENT, JSON.stringify({ day, pages: [...this.sent(day), page] })),
      error: () => { /* the visitor need not know; it is sent again when the page is next opened */ },
    });
  }

  /** The pages already counted on that day. */
  private sent(day: string): string[] {
    const s = JSON.parse(localStorage.getItem(SENT) || 'null') as { day: string; pages: string[] } | null;
    return s?.day === day ? s.pages : [];
  }
}
