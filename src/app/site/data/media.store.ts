import { Injectable, computed, inject, signal } from '@angular/core';
import { HttpClient, HttpContext } from '@angular/common/http';
import { catchError, forkJoin, of } from 'rxjs';
import { environment } from '../../environment/environment';
import { QUIET } from '../../interceptor/network.interceptor';
import { Lang, LocalizedText, pick } from '../../shared/i18n/localized';
import { enText, mapText, ymd } from './events.store';
import { FIRST_SITE_ALBUM, IMG } from './site';

/** Photos, videos and documents from the backend, the way EventsStore loads events: the last answer is kept on this device and shows at once. */

type Status = 'loading' | 'ok' | 'error';
const quiet = () => ({ context: new HttpContext().set(QUIET, true) });

function readSaved<T>(key: string): T[] | null {
  try { const v = JSON.parse(localStorage.getItem(key) || 'null'); return Array.isArray(v) ? v : null; } catch { return null; }
}
function save(key: string, list: unknown[]) {
  try { localStorage.setItem(key, JSON.stringify(list)); } catch { /* storage full or blocked */ }
}

/** A photo as GET /gallery returns it. */
interface ApiPhoto { _id?: string; url: string; utsavamName: LocalizedText; year?: number; location?: LocalizedText; takenOn?: string; about?: LocalizedText; eventId?: string | { _id: string } | null }
/** The part of GET /events the albums need. */
interface ApiEventRef { _id: string; eventNumber: number | string; name: LocalizedText; startDate: string; endDate?: string; location?: LocalizedText }

/** One album: the photos of one event, or (not linked to an event) of one utsavam name and year. month is 'YYYY-MM' and event its _id for linked ones. */
/** The first site's photos of Perumal, after the backend's albums. */
const FIRST: Album = { name: FIRST_SITE_ALBUM.name, year: null, images: FIRST_SITE_ALBUM.images.map(f => IMG + 'first/' + f), sort: 0 };

/** What is known of one photo; day is 'YYYY-MM-DD'. */
export interface PhotoInfo { about?: LocalizedText; place?: LocalizedText; day?: string }

/** info goes with images, one for one; no: the event's number, for its page. */
export interface Album { info?: PhotoInfo[]; no?: string; event?: string; name: LocalizedText; year: number | null; month?: string; images: string[]; sort: number; ids?: string[] }

const dayF = new Intl.DateTimeFormat('en-GB', { timeZone: 'UTC', weekday: 'short', day: 'numeric', month: 'short', year: 'numeric' });
/** "Tue 24 Nov 2026", or the year when the day is not known, then the place. */
export function whenWhere(info: PhotoInfo | undefined, year: number | null, lang: Lang): string {
  return [info?.day ? dayF.format(new Date(info.day)).replace(',', '') : year, info?.place && pick(info.place, lang).text].filter(Boolean).join(' · ');
}

/** Small Cloudinary copy for the grids (as the admin gallery does); falls back to the original URL. */
export const thumb = (url: string) => (url.includes('/upload/') ? url.replace('/upload/', '/upload/w_400,h_400,c_fill,q_auto,f_auto/') : url);

/** Groups photos into albums, newest first, as the old Gallery page does. */
function toAlbums(photos: ApiPhoto[], events: ApiEventRef[] | null): Album[] {
  const byId = new Map((events ?? []).map(e => [e._id, e]));
  const map = new Map<string, Album>();
  for (const p of photos) {
    const id = !p.eventId ? null : typeof p.eventId === 'string' ? p.eventId : p.eventId._id;
    const ev = id ? byId.get(id) : undefined;
    const linked = !!id && (ev !== undefined || events === null);
    const key = linked ? 'event:' + id : `name:${enText(p.utsavamName)}|${Number(p.year) || ''}`;
    let a = map.get(key);
    if (!a) {
      const start = ev ? new Date(ev.startDate) : null;
      const ok = !!start && !isNaN(+start);
      a = { event: linked ? id! : undefined, name: mapText(ev?.name ?? p.utsavamName), year: ok ? +ymd(start!).slice(0, 4) : Number(p.year) || null, month: ok ? ymd(start!).slice(0, 7) : undefined, images: [], info: [], no: ev && String(ev.eventNumber), sort: ok ? +start! : 0, ids: [] };
      map.set(key, a);
    }
    // A linked photo without its own date or place has its utsavam's; an utsavam of many days gives no date.
    const one = ev && (!ev.endDate || ymd(new Date(ev.startDate)) === ymd(new Date(ev.endDate))) ? ev.startDate : undefined;
    const taken = new Date(p.takenOn ?? one ?? NaN), place = mapText(enText(p.location) ? p.location : ev?.location, s => s.replace(/https?:\/\/\S+/g, '').trim());
    a.info!.push({ about: p.about && mapText(p.about), place: enText(place) ? place : undefined, day: isNaN(+taken) ? undefined : ymd(taken) });
    a.images.push(p.url);
    if (p._id) a.ids!.push(p._id);
  }
  return [...map.values()].sort((a, b) => (b.year ?? 0) - (a.year ?? 0) || b.sort - a.sort);
}

@Injectable({ providedIn: 'root' })
export class GalleryStore {
  private http = inject(HttpClient);
  readonly status = signal<Status>('loading');
  /** The albums from the backend. */
  private live = signal<Album[]>([]);
  /** Those, then the first site's photos of Perumal. */
  readonly albums = computed(() => [...this.live(), FIRST]);
  /** The backend has answered since the page opened; until then the list is the saved one. */
  readonly fresh = signal(false);

  constructor() {
    const saved = readSaved<Album>('nms_gallery');
    if (saved) { this.live.set(saved); this.status.set('ok'); }
    forkJoin({
      photos: this.http.get<ApiPhoto[]>(`${environment.apiUrl}/gallery`, quiet()),
      events: this.http.get<ApiEventRef[]>(`${environment.apiUrl}/events`, quiet()).pipe(catchError(() => of(null))),
    }).subscribe({
      next: ({ photos, events }) => {
        const list = toAlbums(photos ?? [], Array.isArray(events) ? events : null);
        this.live.set(list); this.status.set('ok'); save('nms_gallery', list); this.fresh.set(true);
      },
      error: () => { if (!saved) this.status.set('error'); },
    });
  }

  /** The albums of events that start in a month ('YYYY-MM'), with k, their place in albums() for /photos/<k>. */
  inMonth(key: string) { return this.albums().map((a, k) => ({ a, k })).filter(x => x.a.month === key); }
  /** The album of one event (by its _id), with its place in albums(). */
  ofEvent(key?: string) { const k = key ? this.albums().findIndex(a => a.event === key) : -1; return k < 0 ? null : { a: this.albums()[k], k }; }
}

/** A video as GET /media/videos returns it. */
export interface ApiVideo { _id?: string; eventName?: LocalizedText; description?: LocalizedText; youtubeLink?: string; eventId?: string | null }

@Injectable({ providedIn: 'root' })
export class VideosStore {
  private http = inject(HttpClient);
  readonly status = signal<Status>('loading');
  readonly all = signal<ApiVideo[]>([]);
  /** The backend has answered since the page opened; until then the list is the saved one. */
  readonly fresh = signal(false);

  constructor() {
    const saved = readSaved<ApiVideo>('nms_videos');
    if (saved) { this.all.set(saved); this.status.set('ok'); }
    this.http.get<ApiVideo[]>(`${environment.apiUrl}/media/videos`, quiet()).subscribe({
      next: list => { this.all.set(list); this.status.set('ok'); save('nms_videos', list); this.fresh.set(true); },
      error: () => { if (!saved) this.status.set('error'); },
    });
  }

  /** The videos of one event (by its _id). */
  ofEvent(key?: string) { return key ? this.all().filter(v => v.eventId === key) : []; }
}

/** A document as GET /documents returns it. */
export interface ApiDocument { _id: string; title: LocalizedText; language?: string; url: string }

@Injectable({ providedIn: 'root' })
export class DocumentsStore {
  private http = inject(HttpClient);
  readonly status = signal<Status>('loading');
  readonly all = signal<ApiDocument[]>([]);
  /** The backend has answered since the page opened; until then the list is the saved one. */
  readonly fresh = signal(false);

  constructor() {
    const saved = readSaved<ApiDocument>('nms_documents');
    if (saved) { this.all.set(saved); this.status.set('ok'); }
    this.http.get<ApiDocument[]>(`${environment.apiUrl}/documents`, quiet()).subscribe({
      next: list => { this.all.set(list); this.status.set('ok'); save('nms_documents', list); this.fresh.set(true); },
      error: () => { if (!saved) this.status.set('error'); },
    });
  }
}

/** A Google Drive file link as a direct download; other links are returned as they are. */
export function downloadUrl(url: string): string {
  const id = url.match(/drive\.google\.com\/file\/d\/([a-zA-Z0-9_-]+)/)?.[1];
  return id ? `https://drive.google.com/uc?export=download&id=${id}` : url;
}
