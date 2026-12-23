import { Component, computed, inject, input } from '@angular/core';
import { RouterLink } from '@angular/router';
import { SiteService } from '../../site.service';
import { SegTabsComponent } from '../../ui/seg-tabs.component';
import { PagerComponent, pageOf } from '../../ui/pager.component';
import { IMG, PICS, num } from '../../data/site';
import { GalleryStore, thumb } from '../../data/media.store';

/** photos() in docs/prototypes/review.html. */
@Component({
  selector: 'nm-photos-page',
  imports: [RouterLink, SegTabsComponent, PagerComponent],
  host: { style: 'display:contents' },
  template: `
    <h1 class="h1" tabindex="-1">Photos</h1>
    <nm-tabs [names]="['From utsavams', 'Old photos']" [sel]="tab()" />
    @if (tab() === 1) {
      <p class="sub">Old photos of the house and its Acharyas, to browse and download.</p><div class="pics">@for (f of OLD; track $index) {<a [routerLink]="['/photos/old', $index]" [attr.aria-label]="'Old photo ' + ($index + 1)"><img [src]="IMG + f" alt=""></a>}</div>
    } @else {
      @if (store.status() === 'loading') {<p class="sub">Loading the photos…</p>}
      @if (store.status() === 'error') {<p class="sub">The photos could not be loaded. Please try again later.</p>}
      <div [class]="site.desktop() ? '' : 'g2'" [attr.style]="site.desktop() ? 'display:grid;grid-template-columns:repeat(3,1fr);gap:12px' : ''">@for (k of list(); track k) {<a class="card" style="padding:0;overflow:hidden;text-align:left" [routerLink]="['/photos', k]"><span class="thumb" style="display:block" [style.height.px]="site.desktop() ? 150 : 92"><img [src]="thumb(store.albums()[k].images[0])" alt=""></span><span style="display:block;padding:6px 10px"><b style="font-weight:600;font-size:15px;display:-webkit-box;-webkit-line-clamp:2;-webkit-box-orient:vertical;overflow:hidden">{{ store.albums()[k].name }}</b><span style="display:block;font-size:15px;color:var(--soft)">{{ store.albums()[k].images.length }} photos@if (store.albums()[k].year) { · {{ store.albums()[k].year }}}</span></span></a>}</div>
      <nm-pager [total]="store.albums().length" [per]="per()" [page]="page()" />
    }`,
})
export class PhotosPage {
  site = inject(SiteService);
  tab = input(0, { transform: num });
  page = input(0, { transform: num });
  store = inject(GalleryStore);
  IMG = IMG; thumb = thumb;
  OLD = PICS.slice(0, 9);
  per = computed(() => (this.site.desktop() ? 6 : 4));
  list = computed(() => pageOf(this.store.albums().map((_, k) => k), this.per(), this.page()));
}
