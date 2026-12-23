import { Component, computed, inject, input } from '@angular/core';
import { RouterLink } from '@angular/router';
import { SiteService } from '../../site.service';
import { IconComponent } from '../../ui/icon.component';
import { PagerComponent, pageOf } from '../../ui/pager.component';
import { num } from '../../data/site';
import { GalleryStore, thumb } from '../../data/media.store';

/** album() in docs/prototypes/review.html. */
@Component({
  selector: 'nm-album-page',
  imports: [RouterLink, IconComponent, PagerComponent],
  host: { style: 'display:contents' },
  template: `
    @if (A(); as A) {
      <div><div class="eyebrow"><span>Photos</span><span>{{ A.images.length }} photos@if (A.year) { · {{ A.year }}}</span></div><h1 class="h1" tabindex="-1" style="display:-webkit-box;-webkit-line-clamp:2;-webkit-box-orient:vertical;overflow:hidden">{{ A.name }}</h1></div>
      <div class="pics">@for (f of P(); track $index) {<a [routerLink]="['/photos', a(), first() + $index]" [attr.aria-label]="'Photo ' + (first() + $index + 1)"><img [src]="thumb(f)" alt=""></a>}</div>
      <nm-pager [total]="A.images.length" [per]="per()" [page]="page()" />
      <div class="g2"><button class="btn pri" (click)="site.say('All photos of this month download as one file')"><nm-icon name="down" />Download all</button>@if (A.month) {<a class="btn sec" [routerLink]="['/utsavams/month', A.month]">This month's utsavams</a>}</div>
    } @else {
      <h1 class="h1" tabindex="-1">Photos</h1>
      @if (store.status() === 'loading') {<p class="sub">Loading the photos…</p>}
      @if (store.status() === 'error') {<p class="sub">The photos could not be loaded. Please try again later.</p>}
      @if (store.status() === 'ok') {<p class="sub">This album is not here any more.</p>}
    }`,
})
export class AlbumPage {
  site = inject(SiteService);
  store = inject(GalleryStore);
  alb = input(0, { transform: num });
  page = input(0, { transform: num });
  thumb = thumb;
  a = computed(() => Math.max(0, this.alb()));
  A = computed(() => this.store.albums()[this.a()]);
  /** 9 fit on a phone with a short name and no pager; 6 leave room for a two-line name and the pager. */
  per = computed(() => (this.site.desktop() ? 12 : (this.A()?.images.length ?? 0) > 9 ? 6 : 9));
  /** Index of the first photo on this page, so each photo links to its place in the album. */
  first = computed(() => { const n = this.A()?.images.length ?? 0; return Math.min(Math.max(0, this.page()), Math.max(0, Math.ceil(n / this.per()) - 1)) * this.per(); });
  P = computed(() => pageOf(this.A()?.images ?? [], this.per(), this.page()));
}
