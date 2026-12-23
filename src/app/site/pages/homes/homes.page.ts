import { Component, inject } from '@angular/core';
import { NgTemplateOutlet } from '@angular/common';
import { RouterLink } from '@angular/router';
import { SiteService } from '../../site.service';
import { HOMES } from '../../data/content';
import { IMG } from '../../data/site';

/** homes() in docs/prototypes/review.html. */
@Component({
  selector: 'nm-homes-page',
  imports: [NgTemplateOutlet, RouterLink],
  host: { style: 'display:contents' },
  template: `
    <ng-template #items>
      @for (h of HOMES; track $index; let k = $index) {
        <a class="ev" [routerLink]="['/thirumaligais', k]"><span class="thumb" [attr.style]="site.desktop() ? 'width:64px;height:64px;flex:none' : 'width:46px;height:46px;flex:none'"><img [src]="IMG + h[3]" alt=""></span><span><span class="t">{{ h[0] }}@if (k === 0) { <span class="tag t-s" style="margin-left:4px">Swamy is here now</span>}</span><span class="x" style="display:-webkit-box;-webkit-line-clamp:1;-webkit-box-orient:vertical;overflow:hidden">{{ k === 0 ? "Swamy's home · " : '' }}{{ h[1] }}</span></span></a>
      }
    </ng-template>
    <h1 class="h1" tabindex="-1">Our Thirumaligais</h1><p class="sub">Thirumaligai means home. These are the Thirumaligais of the Mudaliandan line. <a class="link" routerLink="/thirumaligai">About the Thirumaligai</a></p>
    @if (site.desktop()) {
      <div style="display:grid;grid-template-columns:1fr 1fr;gap:10px"><ng-container [ngTemplateOutlet]="items" /></div>
    } @else {
      <ng-container [ngTemplateOutlet]="items" />
    }`,
})
export class HomesPage {
  site = inject(SiteService);
  HOMES = HOMES;
  IMG = IMG;
}
