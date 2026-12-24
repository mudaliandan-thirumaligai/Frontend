import { Injectable, computed, inject, signal } from '@angular/core';
import { EventService } from '../../service/event.service';
import { LocalizedText } from '../../shared/i18n/localized';
import { EventType, SiteEvent } from './content';
import { CONTENT_EN } from './content.en';

/** An event as GET /events returns it. */
interface ApiEvent {
  _id?: string;
  eventNumber: number | string;
  name: LocalizedText;
  description?: LocalizedText;
  startDate: string;
  endDate: string;
  location?: LocalizedText;
  googleDriveLink?: string;
  tamilMonth?: LocalizedText;
  pathirikai?: string;
  eventLevel?: string;
}

/** A site event with its texts in both languages; `when` carries the Tamil month, so it is one too. key: the _id that photos and videos point to. */
export type StoreEvent = Omit<SiteEvent, 'name' | 'place' | 'details' | 'when'> & { name: LocalizedText; place: LocalizedText; details: LocalizedText; when: LocalizedText; key?: string };

/** The English value (else the Tamil one), for matching and searching. A plain string is data saved before both languages. */
export const enText = (v: LocalizedText | string | null | undefined) => (typeof v === 'string' ? v : v?.en || v?.ta || '');
/** Both sides of a text, each tidied by f. A plain string counts as English. */
export function mapText(v: LocalizedText | string | null | undefined, f: (s: string) => string = s => s.trim()): LocalizedText {
  if (typeof v === 'string') return { en: f(v) };
  return { en: f(v?.en || ''), ta: f(v?.ta || '') };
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
  return CONTENT_EN.HOMES.findIndex(h => p.includes(h.name.toLowerCase()));
}

function toSite(x: ApiEvent): StoreEvent {
  const start = new Date(x.startDate), end = new Date(x.endDate || x.startDate);
  const type = typeOf(x.eventLevel);
  const url = enText(x.location).match(/https?:\/\/\S+/)?.[0];
  const place = mapText(x.location, s => s.replace(/https?:\/\/\S+/g, '').replace(/\s{2,}/g, ' ').trim());
  const enPlace = enText(place);
  const s = parts(start), e = parts(end);
  const multi = ymd(start) !== ymd(end);
  // Midnight UTC means "no time"; an event at 5:30 am in India carries one second (admin/data/dates.ts)
  const timed = start.getUTCHours() + start.getUTCMinutes() + start.getUTCSeconds() > 0;
  let when = multi
    ? `${s.wd} ${s.day}${s.month !== e.month || s.year !== e.year ? ' ' + s.month + (s.year !== e.year ? ' ' + s.year : '') : ''} to ${e.wd} ${e.day} ${e.month} ${e.year}`
    : `${s.wd} ${s.day} ${s.month} ${s.year}`;
  if (timed) when += ` · ${timeF.format(start)}${end > start ? ' to ' + timeF.format(end) : ''}`;
  const tm = mapText(x.tamilMonth, s => { const v = s.trim(); return v && v[0].toUpperCase() + v.slice(1); });
  const withMonth = (m?: string) => (m ? when + ' · ' + m : when);
  return {
    id: String(x.eventNumber), key: x._id, dd: +s.day, dy: s.wd, mon: s.month.slice(0, 3), type, name: mapText(x.name), place,
    start, end, startYmd: ymd(start), endYmd: ymd(end), when: { en: withMonth(enText(tm)), ta: tm.ta && !tm.ta.startsWith('[TA] ') ? withMonth(tm.ta) : '' },
    details: mapText(x.description), invite: x.pathirikai || undefined, photos: x.googleDriveLink || undefined,
    maps: url || (enPlace ? 'https://www.google.com/maps/search/?api=1&query=' + encodeURIComponent(enPlace) : undefined),
    th: thaniyanOf(type, enText(x.name), enText(x.description)),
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
  readonly all = signal<StoreEvent[]>([]);
  /** The backend has answered since the page opened; until then the list is the saved one. */
  readonly fresh = signal(false);

  constructor() { this.load(); }

  load() {
    const saved = readSaved();
    if (saved) this.show(saved); else this.status.set('loading');
    this.api.getAllEvents().subscribe({
      next: r => {
        const list = r as unknown as ApiEvent[];
        this.show(list);
        save(list);
        this.fresh.set(true);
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
    const m = new Map<string, StoreEvent[]>();
    for (const e of this.past()) { const k = e.startYmd!.slice(0, 7); m.set(k, [...(m.get(k) || []), e]); }
    return [...m].map(([key, events]) => ({ key, events }));
  });

  byId(id: string) { return this.all().find(e => e.id === id); }
  /** Events on any day of a month ('YYYY-MM'). */
  inMonth(key: string) { return this.all().filter(e => e.startYmd!.slice(0, 7) <= key && e.endYmd!.slice(0, 7) >= key); }
  /** Events on a day ('YYYY-MM-DD'). */
  onDay(day: string) { return this.all().filter(e => e.startYmd! <= day && e.endYmd! >= day); }
}
