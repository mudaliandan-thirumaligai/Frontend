import { Injectable, computed, inject, signal } from '@angular/core';
import { HttpClient, HttpContext } from '@angular/common/http';
import { environment } from '../../environment/environment';
import { QUIET } from '../../interceptor/network.interceptor';
import { homeAt, todayYmd, ymd } from './events.store';
import { HOMES } from './content';

/** Where Swamy stays, from GET /schedule. a and b are the first and last day, 'YYYY-MM-DD'. */
export interface Stay { id: string; place: string; address: string; contact: string; info: string; a: string; b: string; home: number }
interface ApiStay { _id: string; startDate: string; endDate: string; place: string; address?: string; contact?: string; additionalInfo?: string }

const MON = ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec'];
export const dayNo = (d: string) => String(+d.slice(8));
export const monOf = (d: string) => MON[+d.slice(5, 7) - 1];
/** "15 Jan" */
export const short = (d: string) => dayNo(d) + ' ' + monOf(d);
/** "16 to 19 Jan", "30 Jan to 2 Feb", "16 Jan" */
export const range = (s: Stay) => (s.a === s.b ? short(s.a) : `${s.a.slice(0, 7) === s.b.slice(0, 7) ? dayNo(s.a) : short(s.a)} to ${short(s.b)}`);

function toStay(x: ApiStay): Stay {
  const place = x.place.trim();
  const exact = HOMES.findIndex(h => h[0].toLowerCase() === place.toLowerCase());
  return { id: x._id, place, address: (x.address || '').trim(), contact: (x.contact || '').trim(), info: (x.additionalInfo || '').trim(), a: ymd(new Date(x.startDate)), b: ymd(new Date(x.endDate)), home: exact >= 0 ? exact : homeAt(place) };
}

/** Loaded once and shared by Home, Swamy and Earlier travels. */
@Injectable({ providedIn: 'root' })
export class StaysStore {
  readonly status = signal<'loading' | 'ok' | 'error'>('loading');
  private all = signal<Stay[]>([]);
  constructor() {
    inject(HttpClient).get<ApiStay[]>(environment.apiUrl + '/schedule', { context: new HttpContext().set(QUIET, true) }).subscribe({
      next: r => { this.all.set(r.map(toStay).sort((x, y) => (x.a < y.a ? -1 : 1))); this.status.set('ok'); },
      error: () => this.status.set('error'),
    });
  }
  readonly now = computed(() => { const t = todayYmd(); return this.all().filter(s => s.a <= t && s.b >= t).pop(); });
  readonly next = computed(() => { const t = todayYmd(); return this.all().filter(s => s.a > t); });
  /** Finished, latest first. */
  readonly past = computed(() => { const t = todayYmd(); return this.all().filter(s => s.b < t).reverse(); });
}
