import { Component, computed, inject, input } from '@angular/core';
import { RouterLink } from '@angular/router';
import { SiteService } from '../../site.service';
import { HA } from '../../data/content';
import { hname, num } from '../../data/site';
import { PagerComponent, pageOf } from '../../ui/pager.component';

/** lineage() in docs/prototypes/review.html. */
@Component({
  selector: 'nm-lineage-page',
  imports: [RouterLink, PagerComponent],
  host: { style: 'display:contents' },
  template: `
    <h1 class="h1" tabindex="-1">Acharyas of our house</h1><p class="sub">From Mudaliandan (1) to Swamy today. Separate from the great guru parampara.</p>
    <div class="list">
      @for (r of rows(); track r.i) {
        <a class="ev" [routerLink]="['/acharyas-of-our-house', r.i]"><span class="date"><b [style.font-size.px]="r.x[0].length > 3 ? 16 : 20">{{ r.x[0] }}</b><small>Acharya</small></span><span><span class="t">@if (hname(r.x); as n) {{{ n }}} @else {<span class="ph">‹name of Acharya {{ r.x[0] }}›</span>}</span><span class="x">{{ r.x[2] ? 'Thirunakshatram: ' + r.x[2] : 'Thirunakshatram to add' }}</span></span></a>
      }
    </div>
    <nm-pager [total]="HA.length" [per]="site.per()" [page]="page()" />`,
})
export class LineagePage {
  site = inject(SiteService);
  page = input(0, { transform: num });
  HA = HA;
  hname = hname;
  rows = computed(() => pageOf(HA.map((x, i) => ({ x, i })), this.site.per(), this.page()));
}
