import { Injectable, signal, computed, inject } from '@angular/core';
import { Location } from '@angular/common';
import { NavigationEnd, NavigationStart, Router, ActivatedRouteSnapshot } from '@angular/router';
import { filter } from 'rxjs';
import { TITLES } from './data/site';
import { translateObjectSignal } from '@jsverse/transloco';
import { LanguageService } from '../shared/services/language.service';

export type DayType = 'norm' | 'star' | 'big';
interface Entry { depth: number; page: string; backTo: string | null }

/**
 * Shared state of the public site, as in the prototype's S object:
 * layout (desktop or phone), the kind of day Home shows, the toast,
 * the prayer text size, the recording player, and the back history.
 */
@Injectable({ providedIn: 'root' })
export class SiteService {
  private router = inject(Router);
  private location = inject(Location);

  /** Desktop layout from 1000px wide, as in the prototype. */
  readonly desktop = signal(typeof window !== 'undefined' && window.innerWidth >= 1000);
  readonly height = signal(typeof window !== 'undefined' ? window.innerHeight : 800);
  private lang = inject(LanguageService).lang;
  /** Tamil on a short desktop (under 800px high): its menu takes a second row, so lists page sooner. */
  readonly taShort = computed(() => this.desktop() && this.lang() === 'ta' && this.height() < 800);
  /** Rows per page in paged lists: 10 on desktop (8 when taShort); 5 on short phones, else 6. */
  readonly per = computed(() => (this.desktop() ? (this.taShort() ? 8 : 10) : this.height() < 700 ? 5 : 6));

  /** The kind of day the menu's preview shows on Home; the real one is in TodayStore. */
  readonly day = signal<DayType>('norm');
  readonly toast = signal<string | null>(null);
  /** Text for the screen-reader live region. */
  readonly live = signal('');
  /** Prayer text size: 0, 1, 2 for A, A+, A++. */
  readonly size = signal(1);
  readonly playing = signal(false);
  readonly menu = signal(false);

  /** The current page key (route data "page") and what the Back button returns to. */
  readonly page = signal('home');
  readonly entry = signal<Entry>({ depth: 0, page: 'home', backTo: null });
  private titles = translateObjectSignal('titles');
  private layout = translateObjectSignal('layout');
  readonly backLabel = computed(() => {
    const e = this.entry();
    const t = (this.titles() || {}) as Record<string, string>, l = (this.layout() || {}) as Record<string, string>;
    const to = (k: string) => (l['backTo'] || 'Back to %p').replace('%p', t[k] || TITLES[k]);
    if (e.depth < 1) return to('home');
    return e.backTo && TITLES[e.backTo] ? to(e.backTo) : l['back'] || 'Back';
  });

  private toastT?: ReturnType<typeof setTimeout>;
  private pending: { replace: boolean; pop: Entry | null } | null = null;
  private first = true;

  constructor() {
    if (typeof window !== 'undefined') {
      window.addEventListener('resize', () => {
        clearTimeout((window as any)._nmr);
        (window as any)._nmr = setTimeout(() => {
          this.desktop.set(window.innerWidth >= 1000);
          this.height.set(window.innerHeight);
        }, 150);
      });
    }
    this.router.events.pipe(filter(e => e instanceof NavigationStart)).subscribe(e => {
      const s = e as NavigationStart;
      const nav = this.router.getCurrentNavigation();
      const pop = s.navigationTrigger === 'popstate' ? (s.restoredState as any)?.nm ?? null : null;
      this.pending = { replace: !!nav?.extras.replaceUrl, pop };
    });
    this.router.events.pipe(filter(e => e instanceof NavigationEnd)).subscribe(() => this.onEnd());
  }

  /** Show a short message, and tell screen readers. */
  say(m: string, show = true) {
    this.live.set(m);
    if (show) {
      this.toast.set(m);
      clearTimeout(this.toastT);
      this.toastT = setTimeout(() => this.toast.set(null), 2600);
    }
  }

  /** One step back: the browser history inside the site, or Home when there is none. */
  back() {
    if (this.entry().depth < 1) this.router.navigateByUrl('/');
    else this.location.back();
  }

  /**
   * Keeps one entry per browser history entry, stored in history.state, so the
   * browser's Back and the on-screen Back agree. Tabs, paging and Previous/Next
   * navigate with replaceUrl, so they don't add an entry (as in the prototype).
   */
  private onEnd() {
    let snap: ActivatedRouteSnapshot = this.router.routerState.snapshot.root;
    while (snap.firstChild) snap = snap.firstChild;
    const page = (snap.data['key'] as string) || 'notfound';
    const cur = this.entry();
    const p = this.pending;
    let next: Entry;
    if (this.first) {
      const kept = (history.state as any)?.nm as Entry | undefined;
      next = kept && kept.page === page ? kept : { depth: 0, page, backTo: null };
      this.first = false;
    } else if (p?.pop) next = p.pop;
    else if (p?.replace) next = { ...cur, page };
    else next = { depth: cur.depth + 1, page, backTo: cur.page };
    try { history.replaceState({ ...(history.state || {}), nm: next }, '', location.href); } catch { /* blocked */ }
    this.entry.set(next);
    if (page !== this.page() || p?.pop) { this.playing.set(false); this.menu.set(false); }
    this.page.set(page);
    this.pending = null;
  }
}
