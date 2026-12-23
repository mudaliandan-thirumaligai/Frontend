import { Component, computed, inject } from '@angular/core';
import { toSignal } from '@angular/core/rxjs-interop';
import { ActivatedRoute, RouterLink } from '@angular/router';
import { SiteService } from '../../site.service';
import { IMG, num } from '../../data/site';
import { IconComponent } from '../../ui/icon.component';

/** bio() in docs/prototypes/review.html. ?page= is the prototype's bp (0..12). */
@Component({
  selector: 'nm-bio-page',
  imports: [RouterLink, IconComponent],
  host: { style: 'display:contents' },
  template: `
    <div><div class="eyebrow"><span>Swamy · his life</span><span>Page {{ i() + 1 }} of {{ n }}</span></div><h1 class="h1" tabindex="-1">His biography</h1></div>
    @if (site.desktop()) {
      <div class="cols" style="grid-template-columns:1fr 1fr">
        <div style="display:flex;flex-direction:column;gap:10px;min-height:0"><div class="thumb" style="flex:1;min-height:0;background:#fff;border:1px solid var(--line2)"><img [src]="src()" [alt]="'Biography, original page ' + (i() + 1)" style="object-fit:contain"></div></div>
        <div style="display:flex;flex-direction:column;gap:10px;min-height:0"><div class="card"><h2 style="font-size:18px">Typed text</h2><p class="sub"><span class="ph">‹the text of this page, typed out, in larger letters›</span></p></div><button class="btn sec" (click)="site.say('The original pages download as one file')"><nm-icon name="down" />Download the original pages</button></div>
      </div>
    } @else {
      <div class="thumb" style="flex:1;min-height:0;background:#fff;border:1px solid var(--line2)"><img [src]="src()" [alt]="'Biography, original page ' + (i() + 1)" style="object-fit:contain"></div>
    }
    <div class="g2">
      @if (i() > 0) {
        <a class="btn sec" routerLink="." [queryParams]="{ page: i() - 1 || null }" replaceUrl><nm-icon name="back" />{{ lab()[0] }}</a>
      } @else {
        <button class="btn sec" disabled style="opacity:.4"><nm-icon name="back" />{{ lab()[0] }}</button>
      }
      @if (i() < n - 1) {
        <a class="btn sec" routerLink="." [queryParams]="{ page: i() + 1 }" replaceUrl>{{ lab()[1] }}<nm-icon name="fwd" /></a>
      } @else {
        <button class="btn sec" disabled style="opacity:.4">{{ lab()[1] }}<nm-icon name="fwd" /></button>
      }
    </div>`,
})
export class BioPage {
  site = inject(SiteService);
  n = 13;
  // Read ?page= directly: the route's data.page ('bio') would win over the query param in input binding.
  private q = toSignal(inject(ActivatedRoute).queryParamMap);
  page = computed(() => num(this.q()?.get('page')));
  i = computed(() => Math.min(Math.max(0, this.page()), this.n - 1));
  src = computed(() => IMG + 'lin/bio-' + (this.i() + 1) + '.jpg');
  lab = computed(() => (this.site.desktop() ? ['Previous page', 'Next page'] : ['Previous', 'Next']));
}
