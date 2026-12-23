import { Component } from '@angular/core';

/** travels() in docs/prototypes/review.html. */
@Component({
  selector: 'nm-travels-page',
  host: { style: 'display:contents' },
  template: `
    <h1 class="h1" tabindex="-1">Swamy's earlier travels</h1><p class="sub">For anyone who wants to look back. Where Swamy is now is on the Swamy page.</p>
    <div class="list">
      @for (m of months; track m) {
        <div class="ev"><span class="date"><b style="font-size:17px">{{ m }}</b><small>2026</small></span><span><span class="t"><span class="ph">‹place›</span></span><span class="x"><span class="ph">‹dates›</span></span></span></div>
      }
    </div>`,
})
export class TravelsPage {
  months = ['Dec', 'Nov', 'Oct', 'Sep', 'Aug'];
}
