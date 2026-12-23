import { Component, computed, inject, input } from '@angular/core';
import { RouterLink } from '@angular/router';
import { SiteService } from '../../site.service';
import { GA } from '../../data/content';
import { IMG, num } from '../../data/site';
import { PagerComponent, pageOf } from '../../ui/pager.component';

/** acharyas() in docs/prototypes/review.html. */
@Component({
  selector: 'nm-acharyas-page',
  imports: [RouterLink, PagerComponent],
  host: { style: 'display:contents' },
  template: `
    <h1 class="h1" tabindex="-1">Aacharyas</h1><p class="sub">The great guru parampara, shared by all Sri Vaishnavas.</p>
    <div class="list">
      @for (r of rows(); track r.i) {
        <a class="ev" [routerLink]="['/aacharyas', r.i]"><span class="thumb" [attr.style]="thumb()"><img [src]="IMG + 'lin/' + r.a[6] + '.jpg'" alt=""></span><span><span class="t">{{ r.a[0] }}</span>@if (mud(r.a)) {<span class="tag t-t">Our house begins with him</span>} @else {<span class="x">{{ r.a[1] }}</span>}</span></a>
      }
    </div>
    <nm-pager [total]="GA.length" [per]="site.per()" [page]="page()" />`,
})
export class AcharyasPage {
  site = inject(SiteService);
  page = input(0, { transform: num });
  GA = GA;
  IMG = IMG;
  // A literal style string: the phone CSS matches [style*="width:46px"].
  thumb = computed(() => { const w = this.site.desktop() ? 56 : 46; return `width:${w}px;height:${w}px`; });
  rows = computed(() => pageOf(GA.map((a, i) => ({ a, i })), this.site.per(), this.page()));
  mud(a: string[]) { return /Mudaliandan/.test(a[0]); }
}
