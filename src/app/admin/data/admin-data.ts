import { Injectable, computed, inject, signal } from '@angular/core';
import { AdminApi } from './admin-api';
import { AdEvent, DayKind, Photo, Stay, Today, Waiting } from './types';
import { dayOf, todayYmd } from './dates';
import { AdminText } from './admin-text';
import { text } from './lang';

/** A list from the backend, shared by the pages. Shows what it has while it reloads. */
export class Res<T> {
  readonly value = signal<T | null>(null);
  readonly status = signal<'idle' | 'loading' | 'ok' | 'error'>('idle');
  readonly error = signal('');
  constructor(private fetch: () => Promise<T>) {}
  /** Load again, for example after a change. Never throws; see status and error. */
  async load() {
    if (this.value() === null) this.status.set('loading');
    try { this.value.set(await this.fetch()); this.status.set('ok'); }
    catch (e) { this.error.set((e as Error).message); if (this.value() === null) this.status.set('error'); }
  }
}

@Injectable({ providedIn: 'root' })
export class AdminData {
  private api = inject(AdminApi);
  private loc = inject(AdminText).loc;
  readonly events = new Res(() => this.api.get<AdEvent[]>('/events'));
  readonly stays = new Res(() => this.api.get<Stay[]>('/schedule'));
  readonly photos = new Res(() => this.api.get<Photo[]>('/gallery'));
  readonly waiting = new Res(() => this.api.get<Waiting>('/contact/waiting'));
  readonly day = new Res(() => this.api.get<{ kind: DayKind }>('/day'));
  readonly today = new Res(() => this.api.get<Today>('/today'));

  /** Whose thirunakshatram it is today, by the Tamil calendar: "A, B". */
  readonly star = computed(() => (this.today.value()?.thirunakshatrams ?? []).map(a => this.loc(a.name)).join(', '));
  /** Today or later, soonest first. */
  readonly coming = computed(() => { const t = todayYmd(); return (this.events.value() ?? []).filter(e => dayOf(e.endDate || e.startDate) >= t).sort((a, b) => (a.startDate < b.startDate ? -1 : 1)); });
  /** Finished, latest first. */
  readonly past = computed(() => { const t = todayYmd(); return (this.events.value() ?? []).filter(e => dayOf(e.endDate || e.startDate) < t).sort((a, b) => (a.startDate < b.startDate ? 1 : -1)); });
  /** The stay Swamy is on today, if any; on a day he travels, the one he goes to, as the visitor site shows. */
  readonly now = computed(() => { const t = todayYmd(); return (this.stays.value() ?? []).filter(s => dayOf(s.startDate) <= t && dayOf(s.endDate) >= t).sort((a, b) => (a.startDate < b.startDate ? -1 : 1)).pop(); });
  /** Later stays, soonest first. */
  readonly next = computed(() => { const t = todayYmd(); return (this.stays.value() ?? []).filter(s => dayOf(s.startDate) > t).sort((a, b) => (a.startDate < b.startDate ? -1 : 1)); });
  /** Photos that nobody has described yet: not from a listed utsavam, and no "what does it show". Visitors still see them. */
  readonly needs = computed(() => (this.photos.value() ?? []).filter(p => !p.eventId && !text(p.about)));
}
