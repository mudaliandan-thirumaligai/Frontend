import { Component, computed, inject, input } from '@angular/core';
import { RouterLink } from '@angular/router';
import { SiteService } from '../../site.service';
import { SegTabsComponent } from '../../ui/seg-tabs.component';
import { PagerComponent, pageOf } from '../../ui/pager.component';
import { ALB, IMG, PICS, albPics, num } from '../../data/site';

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
      <div [class]="site.desktop() ? '' : 'g2'" [attr.style]="site.desktop() ? 'display:grid;grid-template-columns:repeat(3,1fr);gap:12px' : ''">@for (k of list(); track k) {<a class="card" style="padding:0;overflow:hidden;text-align:left" [routerLink]="['/photos', k]"><span class="thumb" style="display:block" [style.height.px]="site.desktop() ? 150 : 92"><img [src]="IMG + albPics(k)[0]" alt=""></span><span style="display:block;padding:6px 10px"><b style="font-weight:600;font-size:15px">{{ ALB[k] }}</b><span style="display:block;font-size:13px;color:var(--soft)"><span class="ph">‹n›</span> photos</span></span></a>}</div>
      <nm-pager [total]="ALB.length" [per]="per()" [page]="page()" />
    }`,
})
export class PhotosPage {
  site = inject(SiteService);
  tab = input(0, { transform: num });
  page = input(0, { transform: num });
  IMG = IMG; ALB = ALB; albPics = albPics;
  OLD = PICS.slice(0, 9);
  per = computed(() => (this.site.desktop() ? 6 : 4));
  list = computed(() => pageOf(ALB.map((_, k) => k), this.per(), this.page()));
}
