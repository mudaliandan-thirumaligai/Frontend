import { Component, computed, inject, input } from '@angular/core';
import { RouterLink } from '@angular/router';
import { SiteService } from '../../site.service';
import { AZ } from '../../data/content';
import { IMG, num } from '../../data/site';
import { PagerComponent, pageOf } from '../../ui/pager.component';

/** azhwars() in docs/prototypes/review.html. */
@Component({
  selector: 'nm-azhwars-page',
  imports: [RouterLink, PagerComponent],
  host: { style: 'display:contents' },
  template: `
    <h1 class="h1" tabindex="-1">Azhwargal</h1>@if (site.desktop()) {<p class="sub">The twelve Azhwars, whose hymns are sung in every Sri Vaishnava home.</p>}
    <div class="list">
      @for (r of rows(); track r.i) {
        <a class="ev" [routerLink]="['/azhwars', r.i]"><span class="thumb" [attr.style]="thumb()"><img [src]="IMG + 'lin/az-' + r.a[2] + '.jpg'" alt=""></span><span><span class="t">{{ r.a[0] }}</span><span class="x">{{ r.a[4] }}</span></span></a>
      }
    </div>
    <nm-pager [total]="AZ.length" [per]="site.per()" [page]="page()" />`,
})
export class AzhwarsPage {
  site = inject(SiteService);
  page = input(0, { transform: num });
  AZ = AZ;
  IMG = IMG;
  // A literal style string: the phone CSS matches [style*="width:46px"].
  thumb = computed(() => { const w = this.site.desktop() ? 56 : 46; return `width:${w}px;height:${w}px`; });
  rows = computed(() => pageOf(AZ.map((a, i) => ({ a, i })), this.site.per(), this.page()));
}
