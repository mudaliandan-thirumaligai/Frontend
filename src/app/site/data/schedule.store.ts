import { Injectable, computed, inject, signal } from '@angular/core';
import { HttpClient, HttpContext } from '@angular/common/http';
import { environment } from '../../environment/environment';
import { QUIET } from '../../interceptor/network.interceptor';
import { LocalizedText } from '../../shared/i18n/localized';
import { enText, homeAt, mapText, todayYmd, ymd } from './events.store';
import { CONTENT_EN } from './content.en';

/** A stay as GET /schedule returns it. */
interface ApiStay {
  _id: string;
  startDate: string;
  endDate: string;
  place: LocalizedText;
  address?: LocalizedText;
  contact?: string;
  additionalInfo?: LocalizedText;
}

/** One stop on Swamy's travels, ready to show. */
export interface Stay {
  id: string;
  place: LocalizedText;
  address: LocalizedText;
  contact: string;
  info: LocalizedText;
  startYmd: string;
  endYmd: string;
  /** Day and short month of the start, for the date box. */
  dd: number;
  mon: string;
  year: string;
  /** "Fri 20 to Tue 24 November 2026", as events.store.ts writes dates. */
  when: string;
  /** "20 to 24 Nov", for the short Next rows. */
  short: string;
  /** "Tue 24 November", the last day. */
  till: string;
  /** Index in HOMES when the place is one of our Thirumaligais, else -1. */
  home: number;
}

const partF = new Intl.DateTimeFormat('en-GB', { timeZone: 'Asia/Kolkata', weekday: 'short', day: 'numeric', month: 'long', year: 'numeric' });
function parts(d: Date) {
  const p = Object.fromEntries(partF.formatToParts(d).map(x => [x.type, x.value]));
  return { wd: p['weekday'], day: p['day'], month: p['month'], year: p['year'] };
}
/** First letter of each word in capitals, as places are typed in lower case at times. */
const title = (s: string) => s.replace(/(^|\s)(\p{Ll})/gu, (_, a, b) => a + b.toUpperCase());

function toStay(x: ApiStay): Stay {
  const start = new Date(x.startDate), end = new Date(x.endDate || x.startDate);
  const s = parts(start), e = parts(end);
  const multi = ymd(start) !== ymd(end);
  const when = multi
    ? `${s.wd} ${s.day}${s.month !== e.month || s.year !== e.year ? ' ' + s.month + (s.year !== e.year ? ' ' + s.year : '') : ''} to ${e.wd} ${e.day} ${e.month} ${e.year}`
    : `${s.wd} ${s.day} ${s.month} ${s.year}`;
  const place = mapText(x.place, v => title(v.trim()));
  const address = mapText(x.address);
  /** An address that only repeats the place is left out. */
  const own = (a?: string, p?: string) => (a?.toLowerCase() === p?.toLowerCase() ? '' : a);
  const exact = CONTENT_EN.HOMES.findIndex(h => h.name.toLowerCase() === enText(place).toLowerCase());
  return {
    id: x._id, place, address: { en: own(address.en, place.en), ta: own(address.ta, place.ta) },
    contact: (x.contact || '').trim(), info: mapText(x.additionalInfo),
    startYmd: ymd(start), endYmd: ymd(end), dd: +s.day, mon: s.month.slice(0, 3), year: s.year,
    when, short: multi ? `${s.day}${s.month !== e.month ? ' ' + s.month.slice(0, 3) : ''} to ${e.day} ${e.month.slice(0, 3)}` : `${s.wd} ${s.day} ${s.month.slice(0, 3)}`, till: `${e.wd} ${e.day} ${e.month}`, home: exact >= 0 ? exact : homeAt(enText(place) + ' ' + enText(address)),
  };
}

/** The last schedule the backend sent, kept on this device. */
const SAVED = 'nms_schedule';
function readSaved(): ApiStay[] | null {
  try { const v = JSON.parse(localStorage.getItem(SAVED) || 'null'); return Array.isArray(v) ? v : null; } catch { return null; }
}
function save(list: ApiStay[]) {
  try { localStorage.setItem(SAVED, JSON.stringify(list)); } catch { /* storage full or blocked */ }
}

/** Swamy's schedule from the backend, loaded once and shared by every page. The saved one shows at once, until the backend answers. */
@Injectable({ providedIn: 'root' })
export class ScheduleStore {
  private http = inject(HttpClient);
  readonly status = signal<'loading' | 'ok' | 'error'>('loading');
  readonly all = signal<Stay[]>([]);
  /** The backend has answered since the page opened; until then the list is the saved one. */
  readonly fresh = signal(false);

  constructor() { this.load(); }

  load() {
    const saved = readSaved();
    if (saved) this.show(saved); else this.status.set('loading');
    this.http.get<ApiStay[]>(environment.apiUrl + '/schedule', { context: new HttpContext().set(QUIET, true) }).subscribe({
      next: list => { this.show(list); save(list); this.fresh.set(true); },
      error: () => { if (!saved) this.status.set('error'); },
    });
  }

  private show(list: ApiStay[]) {
    this.all.set(list.map(toStay).sort((a, b) => a.startYmd.localeCompare(b.startYmd)));
    this.status.set('ok');
  }

  /** Where he is today, if the schedule says; on a day he travels, the place he goes to. */
  readonly now = computed(() => { const t = todayYmd(); return this.all().filter(s => s.startYmd <= t && s.endYmd >= t).pop(); });
  /** Planned, soonest first. */
  readonly next = computed(() => { const t = todayYmd(); return this.all().filter(s => s.startYmd > t); });
  /** Finished, latest first. */
  readonly past = computed(() => { const t = todayYmd(); return this.all().filter(s => s.endYmd < t).reverse(); });
}
