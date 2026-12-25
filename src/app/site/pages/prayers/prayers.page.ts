import { Component, computed, inject, input } from '@angular/core';
import { RouterLink } from '@angular/router';
import { SiteService } from '../../site.service';
import { Prayer } from '../../data/content';
import { ContentService } from '../../data/content.service';
import { GA_PT, Lib, num } from '../../data/site';
import { PagerComponent, pageOf } from '../../ui/pager.component';
import { SegTabsComponent } from '../../ui/seg-tabs.component';
import { TranslocoPipe, provideTranslocoScope } from '@jsverse/transloco';

/** prayers() in docs/prototypes/review.html. ?tab=0..2 (our house, Pothu Thaniyans, Vaazhi Thirunaamam), ?page=N. */
@Component({
  selector: 'nm-prayers-page',
  imports: [RouterLink, PagerComponent, SegTabsComponent, TranslocoPipe],
  providers: [provideTranslocoScope('prayers')],
  host: { style: 'display:contents' },
  template: `
    <h1 class="h1" tabindex="-1">{{ 'prayers.title' | transloco }}</h1>@if (site.desktop()) {<p class="sub">{{ 'prayers.intro' | transloco }}</p>}<a class="new" routerLink="/prayers/today"><span>{{ 'prayers.today' | transloco }}</span><b>{{ 'prayers.recite' | transloco }} →</b></a><nm-tabs [names]="[('prayers.house' | transloco), ('prayers.pothu' | transloco), ('prayers.vaazhi' | transloco)]" [sel]="tab()" />
    <div class="list">
      @for (r of rows(); track r.i) {
        <a class="ev" [routerLink]="link(r.i)">@if (k() === 'h') {<span class="date"><b [style.font-size.px]="r.x.no!.length > 3 ? 16 : 20">{{ r.x.no }}</b></span>}<span><span class="t">@if (k() !== 'h') {{{ r.x.name }}} @else if (r.x.name; as n) {{{ n }}} @else {<span class="ph">{{ 'prayers.namePlaceholder' | transloco: { no: r.x.no } }}</span>}</span><span class="x">{{ meta(r.x) }}</span></span></a>
      }
    </div>
    <nm-pager [total]="all().length" [per]="per()" [page]="page()" />`,
})
export class PrayersPage {
  site = inject(SiteService);
  tab = input(0, { transform: num });
  page = input(0, { transform: num });
  c = inject(ContentService);
  k = computed<Lib>(() => (['h', 'p', 'v'] as Lib[])[this.tab()] || 'h');
  all = computed(() => this.c.lib(this.k()));
  per = computed(() => (this.site.desktop() ? (this.site.taShort() ? 6 : 8) : 5));
  rows = computed(() => pageOf(this.all().map((x, i) => ({ x, i })), this.per(), this.page()));
  /** His own page, where his thaniyan stands out; the prayer reader for those without one. */
  link(i: number) {
    if (this.k() === 'h') return ['/acharyas-of-our-house', i];
    const g = this.k() === 'p' ? GA_PT.indexOf(i) : -1;
    return g < 0 ? ['/prayers', this.k(), i] : ['/aacharyas', g];
  }
  meta(x: Prayer) { return [this.k() === 'h' ? '' : x.alias, x.star].filter(Boolean).join(' · ') || '\u00a0'; }
}
