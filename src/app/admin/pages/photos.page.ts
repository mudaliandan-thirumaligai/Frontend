import { Component, computed, inject, input, signal } from '@angular/core';
import { TranslocoPipe } from '@jsverse/transloco';
import { Router, RouterLink } from '@angular/router';
import { AdminUi } from '../admin-ui.service';
import { AdminData } from '../data/admin-data';
import { AdminText, T } from '../data/admin-text';
import { AdEvent, Photo } from '../data/types';
import { dayOf } from '../data/dates';
import { AdIconComponent } from '../ui/ad-icon.component';
import { FieldComponent } from '../ui/field.component';
import { StateComponent } from '../ui/state.component';
import { PagerComponent, pageOf } from '../../site/ui/pager.component';
import { LocalizedPipe, LocalizedText } from '../../shared/i18n/localized';
import { text, words } from '../data/lang';

/** "1 photo", "38 photos" */
export const nPhotos = (t: T, n: number) => t(n === 1 ? 'photos.one' : 'photos.many', { n });
/** The picture in a smaller size, made by Cloudinary; other addresses stay as they are. */
export const sized = (url: string, how: string) => url.replace('/upload/', `/upload/${how},q_auto,f_auto/`);
/** Photos of one occasion that is not linked to an utsavam. */
export const setKey = (p: Photo) => [text(p.utsavamName), p.year, text(p.location)].join('|');

export interface Album { key: string; name: LocalizedText; year: number | string; place: LocalizedText; linked: boolean; day: string; photos: Photo[]; params: Record<string, string | number> }

/** Photos by utsavam, or else by name, year and place; the latest occasion first. */
export function albumsOf(photos: Photo[], events: AdEvent[]): Album[] {
  const all = new Map<string, Album>();
  for (const p of photos) {
    const key = p.eventId || setKey(p);
    const known = all.get(key);
    if (known) { known.photos.push(p); continue; }
    const e = p.eventId ? events.find(x => x._id === p.eventId) : undefined;
    const day = dayOf(e?.startDate ?? p.takenOn) || String(p.year ?? '');
    all.set(key, {
      key, day, linked: !!p.eventId, name: e?.name ?? p.utsavamName, year: e ? day.slice(0, 4) : p.year, place: text(e?.location) ? e!.location! : p.location, photos: [p],
      params: p.eventId ? { event: p.eventId } : { name: text(p.utsavamName), year: p.year, place: text(p.location) },
    });
  }
  return [...all.values()].sort((a, b) => (a.day < b.day ? 1 : a.day > b.day ? -1 : 0));
}

/** After the server saved a change: show it at once, then load the list again. */
export function photosChanged(data: AdminData, ids: string[], change: Partial<Photo>) {
  data.photos.value.update(l => l && l.map(p => (ids.includes(p._id) ? { ...p, ...change } : p)));
  data.photos.load();
}

/** photos() in docs/prototypes/admin.html, with the real albums. */
@Component({
  selector: 'ad-photos',
  imports: [RouterLink, AdIconComponent, FieldComponent, StateComponent, PagerComponent, LocalizedPipe, TranslocoPipe],
  host: { style: 'display:contents' },
  template: `
    <div class="row sp"><h1 class="h1" tabindex="-1">{{ 'admin.photos.title' | transloco }}</h1><a class="btn pri" routerLink="/admin/photos/new"><ad-icon name="plus" />{{ 'admin.photos.add' | transloco }}</a></div>
    <ad-state [of]="data.photos">
      @if (data.needs().length; as n) { <a class="new" style="min-height:44px" routerLink="/admin/photos/details"><span>{{ (n === 1 ? 'admin.photos.needOne' : 'admin.photos.needMany') | transloco:{ n: n } }}</span><b style="white-space:nowrap">{{ 'admin.photos.fillIn' | transloco }}</b></a> }
      @if (all().length) {
        @if (many()) {
          <div class="g2" style="max-width:604px">
            <ad-field [label]="('admin.common.search' | transloco)" type="search" [value]="find()" (valueChange)="find.set($event); first()" />
            <div class="field"><label for="ph-year">{{ 'admin.photos.year' | transloco }}</label><select id="ph-year" (change)="year.set($any($event.target).value); first()"><option value="">{{ 'admin.photos.allYears' | transloco }}</option>@for (y of years(); track y) { <option [value]="y" [selected]="y === year()">{{ y }}</option> }</select></div>
          </div>
        } @else { <h2 style="font-size:20px">{{ 'admin.photos.albums' | transloco }}</h2> }
        @if (shown().length) {
          <div class="list">
            @for (a of rows(); track a.key) {
              <a class="ev" routerLink="/admin/photos/album" [queryParams]="a.params"><span class="thumb" style="width:72px;height:56px"><img [src]="sized(a.photos[0].url, 'w_144,h_112,c_fill')" alt=""></span><span style="min-width:0"><span class="t">{{ a.name | localized }}</span><span class="x">{{ nPhotos(a.photos.length) }} · {{ a.year }} · {{ a.place | localized }}</span><span class="x">{{ (a.linked ? 'admin.photos.linked' : 'admin.photos.notListed') | transloco }}</span></span></a>
            }
          </div>
          <nm-pager [total]="shown().length" [per]="per()" [page]="page()" />
        } @else { <div class="card col" style="flex-shrink:0"><b>{{ 'admin.photos.noMatch' | transloco }}</b><div class="row"><button class="btn sec" type="button" (click)="find.set(''); year.set('')">{{ 'admin.photos.showAll' | transloco }}</button></div></div> }
      } @else { <div class="card"><b>{{ 'admin.photos.none' | transloco }}</b><p class="sub">{{ 'admin.photos.useAdd' | transloco }}</p></div> }
    </ad-state>`,
})
export class AdminPhotosPage {
  data = inject(AdminData);
  private ui = inject(AdminUi);
  private router = inject(Router);
  page = input(0, { transform: (v: unknown) => +(v || 0) });
  private t = inject(AdminText).t;
  sized = sized;
  nPhotos = (n: number) => nPhotos(this.t, n);
  find = signal('');
  year = signal('');
  all = computed(() => albumsOf(this.data.photos.value() ?? [], this.data.events.value() ?? []));
  /** More than fits one screen: then there is a search, a year and pages. */
  many = computed(() => this.all().length > (this.ui.desktop() ? 10 : 5));
  per = computed(() => (this.ui.desktop() ? (this.many() ? 8 : 10) : this.many() ? 4 : 5));
  years = computed(() => [...new Set(this.all().map(a => String(a.year)))].sort().reverse());
  shown = computed(() => {
    const q = this.find().trim().toLowerCase(), y = this.year();
    return this.all().filter(a => (!y || String(a.year) === y) && (!q || `${words(a.name)} ${words(a.place)} ${a.year}`.toLowerCase().includes(q)));
  });
  rows = computed(() => pageOf(this.shown(), this.per(), this.page()));

  constructor() { this.data.photos.load(); this.data.events.load(); }
  /** Back to the first page when the filter changes. */
  first() { if (this.page()) this.router.navigate([], { queryParams: { page: null }, queryParamsHandling: 'merge', replaceUrl: true }); }
}
