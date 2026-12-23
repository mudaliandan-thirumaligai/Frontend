import { Component, computed, inject, input } from '@angular/core';
import { RouterLink } from '@angular/router';
import { SiteService } from '../../site.service';
import { ContentService } from '../../data/content.service';
import { IMG, num } from '../../data/site';
import { PagerComponent, pageOf } from '../../ui/pager.component';
import { TranslocoPipe, provideTranslocoScope } from '@jsverse/transloco';

/** azhwars() in docs/prototypes/review.html. */
@Component({
  selector: 'nm-azhwars-page',
  imports: [RouterLink, PagerComponent, TranslocoPipe],
  providers: [provideTranslocoScope('azhwars')],
  host: { style: 'display:contents' },
  template: `
    <h1 class="h1" tabindex="-1">{{ 'azhwars.title' | transloco }}</h1>@if (site.desktop()) {<p class="sub">{{ 'azhwars.intro' | transloco }}</p>}
    <div class="list">
      @for (r of rows(); track r.i) {
        <a class="ev" [routerLink]="['/azhwars', r.i]"><span class="thumb" [attr.style]="thumb()"><img [src]="IMG + 'lin/az-' + r.a.key + '.jpg'" alt=""></span><span><span class="t">{{ r.a.name }}</span><span class="x">{{ r.a.star }}</span></span></a>
      }
    </div>
    <nm-pager [total]="c.az().length" [per]="site.per()" [page]="page()" />`,
})
export class AzhwarsPage {
  site = inject(SiteService);
  page = input(0, { transform: num });
  c = inject(ContentService);
  IMG = IMG;
  // A literal style string: the phone CSS matches [style*="width:46px"].
  thumb = computed(() => { const w = this.site.desktop() ? 56 : 46; return `width:${w}px;height:${w}px`; });
  rows = computed(() => pageOf(this.c.az().map((a, i) => ({ a, i })), this.site.per(), this.page()));
}
