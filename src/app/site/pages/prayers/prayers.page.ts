import { Component, computed, inject, input } from '@angular/core';
import { RouterLink } from '@angular/router';
import { SiteService } from '../../site.service';
import { Lib, hname, libOf, num } from '../../data/site';
import { PagerComponent, pageOf } from '../../ui/pager.component';
import { SegTabsComponent } from '../../ui/seg-tabs.component';

/** prayers() in docs/prototypes/review.html. ?tab=0..2 (our house, Pothu Thaniyans, Vaazhi Thirunaamam), ?page=N. */
@Component({
  selector: 'nm-prayers-page',
  imports: [RouterLink, PagerComponent, SegTabsComponent],
  host: { style: 'display:contents' },
  template: `
    <h1 class="h1" tabindex="-1">Prayers</h1>@if (site.desktop()) {<p class="sub">Thaniyans of our house first, then the guru parampara. Tamil script and a recording for every prayer are coming.</p>}<a class="new" routerLink="/prayers/today"><span>Today's prayers · the last 4 Acharyas</span><b>Recite →</b></a><nm-tabs [names]="['Our house', 'Pothu Thaniyans', 'Vaazhi Thirunaamam']" [sel]="tab()" />
    <div class="list">
      @for (r of rows(); track r.i) {
        <a class="ev" [routerLink]="['/prayers', k(), r.i]">@if (k() === 'h') {<span class="date"><b [style.font-size.px]="r.x[0].length > 3 ? 16 : 20">{{ r.x[0] }}</b></span>}<span><span class="t">@if (k() !== 'h') {{{ r.x[0] }}} @else if (hname(r.x); as n) {{{ n }}} @else {<span class="ph">‹name of Acharya {{ r.x[0] }}›</span>}</span><span class="x">{{ meta(r.x) }}</span></span></a>
      }
    </div>
    <nm-pager [total]="all().length" [per]="per()" [page]="page()" />`,
})
export class PrayersPage {
  site = inject(SiteService);
  tab = input(0, { transform: num });
  page = input(0, { transform: num });
  hname = hname;
  k = computed<Lib>(() => (['h', 'p', 'v'] as Lib[])[this.tab()] || 'h');
  all = computed(() => libOf(this.k()));
  per = computed(() => (this.site.desktop() ? 8 : 5));
  rows = computed(() => pageOf(this.all().map((x, i) => ({ x, i })), this.per(), this.page()));
  meta(x: string[]) { return [this.k() === 'h' ? '' : x[1], x[2]].filter(Boolean).join(' · ') || '\u00a0'; }
}
