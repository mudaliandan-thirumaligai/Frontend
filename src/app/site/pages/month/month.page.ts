import { Component, computed, inject, input } from '@angular/core';
import { NgTemplateOutlet } from '@angular/common';
import { RouterLink } from '@angular/router';
import { SiteService } from '../../site.service';
import { num } from '../../data/site';
import { EventsStore, enText, monthLabel, todayYmd } from '../../data/events.store';
import { GalleryStore, VideosStore, thumb } from '../../data/media.store';
import { EvRowComponent } from '../../ui/ev-row.component';
import { PagerComponent, pageOf } from '../../ui/pager.component';
import { TranslocoPipe, provideTranslocoScope } from '@jsverse/transloco';

/** month() in docs/prototypes/review.html: one month's round-up. Events and photos come from the backend. */
@Component({
  selector: 'nm-month-page',
  imports: [RouterLink, NgTemplateOutlet, EvRowComponent, PagerComponent, TranslocoPipe],
  host: { style: 'display:contents' },
  providers: [provideTranslocoScope('month')],
  template: `
    <ng-template #evs>
      @if (store.status() === 'loading') {<p class="sub">{{ 'month.loading' | transloco }}</p>}
      @else if (store.status() === 'error') {<p class="sub">{{ 'month.loadError' | transloco }}</p>}
      @else if (!events().length) {<p class="sub">{{ 'month.noUtsavams' | transloco }}</p>}
      @for (e of evPage(); track e.id) {<nm-ev-row [e]="e" />}
      <nm-pager [total]="events().length" [per]="per()" [page]="page()" />
    </ng-template>
    <ng-template #strip>
      @if (gallery.status() === 'ok' && !count()) {<p class="sub">{{ 'month.noPhotos' | transloco }}</p>}
      @else if (count()) {<div class="pics" [style.grid-template-columns]="'repeat(' + (d() ? 6 : 4) + ',1fr)'">@for (f of pics(); track $index) {<a [routerLink]="['/photos', f.k, f.i]" [attr.aria-label]="'month.photoN' | transloco: { n: $index + 1 }"><img [src]="thumb(f.url)" alt=""></a>}</div>}
    </ng-template>

    <div><div class="eyebrow"><span>{{ 'month.roundUp' | transloco }}</span></div><h1 class="h1" tabindex="-1">{{ m() }}</h1></div>
    <div style="display:grid;grid-template-columns:repeat(3,1fr);gap:8px">
      <div class="stat"><b>{{ store.status() === 'ok' ? events().length : '…' }}</b><span>{{ 'month.utsavams' | transloco }}</span></div>
      <div class="stat"><b>{{ gallery.status() === 'ok' ? count() : '…' }}</b><span>{{ 'month.photos' | transloco }}</span></div>
      <div class="stat"><b>{{ videos.status() === 'ok' ? vids() : '…' }}</b><span>{{ 'month.videos' | transloco }}</span></div>
    </div>
    @if (d()) {
      <div class="cols"><div style="display:flex;flex-direction:column;gap:8px;min-height:0"><ng-container [ngTemplateOutlet]="evs" /></div><div style="display:flex;flex-direction:column;gap:10px;min-height:0"><ng-container [ngTemplateOutlet]="strip" />@if (count()) {<a class="btn sec" [routerLink]="albs().length === 1 ? ['/photos', albs()[0].k] : ['/photos']">{{ 'month.allPhotosOf' | transloco: { month: m() } }}</a>}</div></div>
    } @else {
      <ng-container [ngTemplateOutlet]="evs" /><ng-container [ngTemplateOutlet]="strip" />
    }`,
})
export class MonthPage {
  site = inject(SiteService);
  store = inject(EventsStore);
  /** The month, 'YYYY-MM' (old links with an album number fall back to this month). */
  alb = input<string>('');
  page = input(0, { transform: num });
  d = this.site.desktop;
  key = computed(() => (/^\d{4}-\d{2}$/.test(this.alb()) ? this.alb() : todayYmd().slice(0, 7)));
  m = computed(() => monthLabel(this.key()));
  events = computed(() => this.store.inMonth(this.key()));
  per = computed(() => (this.d() ? 3 : 2));
  evPage = computed(() => pageOf(this.events(), this.per(), this.page()));
  gallery = inject(GalleryStore);
  videos = inject(VideosStore);
  thumb = thumb;
  /** The albums of this month's events; k is the album's place for /photos/<k>. */
  albs = computed(() => this.gallery.inMonth(this.key()));
  count = computed(() => this.albs().reduce((n, x) => n + x.a.images.length, 0));
  /** The first photos across the month's albums, each with its album k and place i. */
  pics = computed(() => this.albs().flatMap(x => x.a.images.map((url, i) => ({ k: x.k, i, url }))).slice(0, this.d() ? 6 : 4));
  /** The videos linked to this month's utsavams; one that is not linked is counted when it has the name of one of them. */
  vids = computed(() => {
    const ids = new Set(this.events().map(e => e.key)), names = new Set(this.events().map(e => enText(e.name).toLowerCase()));
    return this.videos.all().filter(v => (v.eventId ? ids.has(v.eventId) : names.has(enText(v.eventName).trim().toLowerCase()))).length;
  });
}
