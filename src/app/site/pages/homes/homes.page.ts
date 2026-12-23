import { Component, inject } from '@angular/core';
import { provideTranslocoScope, TranslocoPipe } from '@jsverse/transloco';
import { NgTemplateOutlet } from '@angular/common';
import { RouterLink } from '@angular/router';
import { SiteService } from '../../site.service';
import { ContentService } from '../../data/content.service';
import { IMG } from '../../data/site';

/** homes() in docs/prototypes/review.html. */
@Component({
  selector: 'nm-homes-page',
  imports: [NgTemplateOutlet, RouterLink, TranslocoPipe],
  providers: [provideTranslocoScope('homes')],
  host: { style: 'display:contents' },
  template: `
    <ng-template #items>
      @for (h of c.homes(); track $index; let k = $index) {
        <a class="ev" [routerLink]="['/thirumaligais', k]"><span class="thumb" [attr.style]="site.desktop() ? 'width:64px;height:64px;flex:none' : 'width:46px;height:46px;flex:none'"><img [src]="IMG + h.img" alt=""></span><span><span class="t">{{ h.name }}@if (k === 0) { <span class="tag t-s" style="margin-left:4px">{{ 'homes.hereNow' | transloco }}</span>}</span><span class="x" style="display:-webkit-box;-webkit-line-clamp:1;-webkit-box-orient:vertical;overflow:hidden">{{ k === 0 ? ('homes.swamysHome' | transloco) + ' · ' : '' }}{{ h.about }}</span></span></a>
      }
    </ng-template>
    <h1 class="h1" tabindex="-1">{{ 'homes.title' | transloco }}</h1><p class="sub">{{ 'homes.intro' | transloco }} <a class="link" routerLink="/thirumaligai">{{ 'homes.about' | transloco }}</a></p>
    @if (site.desktop()) {
      <div style="display:grid;grid-template-columns:1fr 1fr;gap:10px"><ng-container [ngTemplateOutlet]="items" /></div>
    } @else {
      <ng-container [ngTemplateOutlet]="items" />
    }`,
})
export class HomesPage {
  site = inject(SiteService);
  c = inject(ContentService);
  IMG = IMG;
}
