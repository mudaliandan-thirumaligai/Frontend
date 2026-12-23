import { Injectable, computed, inject, signal } from '@angular/core';
import { EventService } from '../../service/event.service';
import { EventType, SiteEvent } from './content';
import { HOMES } from './content';

/** An event as GET /events returns it. */
interface ApiEvent {
  eventNumber: number | string;
  name: string;
  description?: string;
  startDate: string;
  endDate: string;
  location?: string;
  googleDriveLink?: string;
  tamilMonth?: string;
  pathirikai?: string;
  eventLevel?: string;
}

const TZ = 'Asia/Kolkata';
const ymdF = new Intl.DateTimeFormat('en-CA', { timeZone: TZ, year: 'numeric', month: '2-digit', day: '2-digit' });
const partF = new Intl.DateTimeFormat('en-GB', { timeZone: TZ, weekday: 'short', day: 'numeric', month: 'long', year: 'numeric' });
const timeF = new Intl.DateTimeFormat('en-IN', { timeZone: TZ, hour: 'numeric', minute: '2-digit', hour12: true });
const MON = ['January', 'February', 'March', 'April', 'May', 'June', 'July', 'August', 'September', 'October', 'November', 'December'];

/** "YYYY-MM-DD" of a moment, in India. */
export const ymd = (d: Date) => ymdF.format(d);
export const todayYmd = () => ymd(new Date());
/** "YYYY-MM" to "November 2026". */
export const monthLabel = (key: string) => MON[+key.slice(5, 7) - 1] + ' ' + key.slice(0, 4);
export const monthName = (key: string) => MON[+key.slice(5, 7) - 1];
/** "November 2026" to "2026-11". */
export const labelKey = (label: string) => { const [m, y] = label.split(' '); return `${y}-${String(MON.indexOf(m) + 1).padStart(2, '0')}`; };

function parts(d: Date) {
  const p = Object.fromEntries(partF.formatToParts(d).map(x => [x.type, x.value]));
  return { wd: p['weekday'], day: p['day'], month: p['month'], year: p['year'] };
}

/** Backend types to the site's: Others and Theertham show as "Other" (no backend change, as agreed). */
const typeOf = (l?: string): EventType => (l === 'thirunakchathiram' ? 't' : l === 'utsavam' ? 'u' : 'o');

/** The house Acharya (TH key) or Mudaliandan ('mud') whose thaniyan suits an event, when it is his thirunakshatram. */
function thaniyanOf(type: EventType, name: string, desc: string): string | undefined {
  const s = name + ' ' + desc;
  if (type !== 't' && !/avathara|thirunak|thirunatch/i.test(name)) return undefined;
  if (/bhakthis?h?ara/i.test(s)) return '24';
  if (/ramanujacharya/i.test(s)) return '23';
  if (/venkatacharya|ventakaach/i.test(s)) return '22A';
  if (/s(h)?r[ie]+sailach|sreesaila/i.test(s)) return '22';
  if (/mudali|punarvas/i.test(s)) return 'mud';
  return undefined;
}

/** The Thirumaligai a location names, if it is one of ours. */
export function homeAt(place: string): number {
  const p = place.toLowerCase();
  if (!/thiruma+ligai/.test(p)) return -1;
  if (/sp koil|singaperumal/.test(p)) return 0;
  return HOMES.findIndex(h => p.includes(h[0].toLowerCase()));
}

function toSite(x: ApiEvent): SiteEvent {
  const start = new Date(x.startDate), end = new Date(x.endDate || x.startDate);
  const type = typeOf(x.eventLevel);
  const loc = (x.location || '').trim();
  const url = loc.match(/https?:\/\/\S+/)?.[0];
  const place = loc.replace(/https?:\/\/\S+/g, '').replace(/\s{2,}/g, ' ').trim();
  const s = parts(start), e = parts(end);
  const multi = ymd(start) !== ymd(end);
  // Midnight UTC means "no time"; an event at 5:30 am in India carries one second (admin/data/dates.ts)
  const timed = start.getUTCHours() + start.getUTCMinutes() + start.getUTCSeconds() > 0;
  let when = multi
    ? `${s.wd} ${s.day}${s.month !== e.month || s.year !== e.year ? ' ' + s.month + (s.year !== e.year ? ' ' + s.year : '') : ''} to ${e.wd} ${e.day} ${e.month} ${e.year}`
    : `${s.wd} ${s.day} ${s.month} ${s.year}`;
  if (timed) when += ` · ${timeF.format(start)}${end > start ? ' to ' + timeF.format(end) : ''}`;
  const tm = (x.tamilMonth || '').trim();
  if (tm) when += ' · ' + tm[0].toUpperCase() + tm.slice(1);
  return {
    id: String(x.eventNumber), dd: +s.day, dy: s.wd, mon: s.month.slice(0, 3), type, name: x.name.trim(), place,
    start, end, startYmd: ymd(start), endYmd: ymd(end), when,
    details: (x.description || '').trim(), invite: x.pathirikai || undefined, photos: x.googleDriveLink || undefined,
    maps: url || (place ? 'https://www.google.com/maps/search/?api=1&query=' + encodeURIComponent(place) : undefined),
    th: thaniyanOf(type, x.name, x.description || ''),
  };
}

/** The last events the backend sent, kept on this device. */
const SAVED = 'nms_events';
function readSaved(): ApiEvent[] | null {
  try { const v = JSON.parse(localStorage.getItem(SAVED) || 'null'); return Array.isArray(v) ? v : null; } catch { return null; }
}
function save(list: ApiEvent[]) {
  try { localStorage.setItem(SAVED, JSON.stringify(list)); } catch { /* storage full or blocked */ }
}

/** Events from the backend, loaded once and shared by every page. The saved ones show at once, until the backend answers. */
@Injectable({ providedIn: 'root' })
export class EventsStore {
  private api = inject(EventService);
  readonly status = signal<'loading' | 'ok' | 'error'>('loading');
  readonly all = signal<SiteEvent[]>([]);

  constructor() { this.load(); }

  load() {
    const saved = readSaved();
    if (saved) this.show(saved); else this.status.set('loading');
    this.api.getAllEvents().subscribe({
      next: r => {
        const list = r as unknown as ApiEvent[];
        this.show(list);
        save(list);
      },
      error: () => { if (!saved) this.status.set('error'); },
    });
  }

  private show(list: ApiEvent[]) {
    this.all.set(list.map(toSite).sort((a, b) => +a.start! - +b.start!));
    this.status.set('ok');
  }

  /** On now or later, soonest first (an event on today comes first). */
  readonly upcoming = computed(() => { const t = todayYmd(); return this.all().filter(e => e.endYmd! >= t); });
  /** Finished, latest first. */
  readonly past = computed(() => { const t = todayYmd(); return this.all().filter(e => e.endYmd! < t).reverse(); });
  /** What "Coming up" shows: the upcoming events, or the latest past ones when nothing is scheduled. */
  readonly shown = computed(() => {
    const up = this.upcoming();
    return up.length ? { recent: false, list: up } : { recent: true, list: this.past().slice(0, 5) };
  });
  /** Months that have past events, latest first: { key: 'YYYY-MM', events }. */
  readonly pastMonths = computed(() => {
    const m = new Map<string, SiteEvent[]>();
    for (const e of this.past()) { const k = e.startYmd!.slice(0, 7); m.set(k, [...(m.get(k) || []), e]); }
    return [...m].map(([key, events]) => ({ key, events }));
  });

  byId(id: string) { return this.all().find(e => e.id === id); }
  /** Events on any day of a month ('YYYY-MM'). */
  inMonth(key: string) { return this.all().filter(e => e.startYmd!.slice(0, 7) <= key && e.endYmd!.slice(0, 7) >= key); }
  /** Events on a day ('YYYY-MM-DD'). */
  onDay(day: string) { return this.all().filter(e => e.startYmd! <= day && e.endYmd! >= day); }
}
