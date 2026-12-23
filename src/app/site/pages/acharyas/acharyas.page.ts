import { Component, computed, inject, input } from '@angular/core';
import { RouterLink } from '@angular/router';
import { SiteService } from '../../site.service';
import { ContentService } from '../../data/content.service';
import { IMG, MUD_GA, num } from '../../data/site';
import { PagerComponent, pageOf } from '../../ui/pager.component';
import { TranslocoPipe, provideTranslocoScope } from '@jsverse/transloco';

/** acharyas() in docs/prototypes/review.html. */
@Component({
  selector: 'nm-acharyas-page',
  imports: [RouterLink, PagerComponent, TranslocoPipe],
  providers: [provideTranslocoScope('acharyas')],
  host: { style: 'display:contents' },
  template: `
    <h1 class="h1" tabindex="-1">{{ 'acharyas.title' | transloco }}</h1><p class="sub">{{ 'acharyas.intro' | transloco }}</p>
    <div class="list">
      @for (r of rows(); track r.i) {
        <a class="ev" [routerLink]="['/aacharyas', r.i]"><span class="thumb" [attr.style]="thumb()"><img [src]="IMG + 'lin/' + r.a.key + '.jpg'" alt=""></span><span><span class="t">{{ r.a.name }}</span>@if (r.i === MUD_GA) {<span class="tag t-t">{{ 'acharyas.houseBegins' | transloco }}</span>} @else {<span class="x">{{ r.a.lived }}</span>}</span></a>
      }
    </div>
    <nm-pager [total]="c.ga().length" [per]="site.per()" [page]="page()" />`,
})
export class AcharyasPage {
  site = inject(SiteService);
  page = input(0, { transform: num });
  c = inject(ContentService);
  MUD_GA = MUD_GA;
  IMG = IMG;
  // A literal style string: the phone CSS matches [style*="width:46px"].
  thumb = computed(() => { const w = this.site.desktop() ? 56 : 46; return `width:${w}px;height:${w}px`; });
  rows = computed(() => pageOf(this.c.ga().map((a, i) => ({ a, i })), this.site.per(), this.page()));
}
