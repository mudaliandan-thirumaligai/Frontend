import { Component, computed, inject, input } from '@angular/core';
import { RouterLink } from '@angular/router';
import { SiteService } from '../../site.service';
import { ContentService } from '../../data/content.service';
import { num } from '../../data/site';
import { PagerComponent, pageOf } from '../../ui/pager.component';
import { TranslocoPipe, provideTranslocoScope } from '@jsverse/transloco';

/** lineage() in docs/prototypes/review.html. */
@Component({
  selector: 'nm-lineage-page',
  imports: [RouterLink, PagerComponent, TranslocoPipe],
  providers: [provideTranslocoScope('lineage')],
  host: { style: 'display:contents' },
  template: `
    <h1 class="h1" tabindex="-1">{{ 'lineage.title' | transloco }}</h1><p class="sub">{{ 'lineage.intro' | transloco }}</p>
    <div class="list">
      @for (r of rows(); track r.i) {
        <a class="ev" [routerLink]="['/acharyas-of-our-house', r.i]"><span class="date"><b [style.font-size.px]="r.x.no!.length > 3 ? 16 : 20">{{ r.x.no }}</b><small>{{ 'lineage.acharya' | transloco }}</small></span><span><span class="t">@if (r.x.name; as n) {{{ n }}} @else {<span class="ph">{{ 'lineage.namePlaceholder' | transloco: { no: r.x.no } }}</span>}</span><span class="x">{{ (r.x.star ? 'lineage.star' : 'lineage.starToAdd') | transloco: { star: r.x.star } }}</span></span></a>
      }
    </div>
    <nm-pager [total]="c.ha().length" [per]="site.per()" [page]="page()" />`,
})
export class LineagePage {
  site = inject(SiteService);
  page = input(0, { transform: num });
  c = inject(ContentService);
  rows = computed(() => pageOf(this.c.ha().map((x, i) => ({ x, i })), this.site.per(), this.page()));
}
