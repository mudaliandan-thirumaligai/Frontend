import { Component } from '@angular/core';
import { RouterLink } from '@angular/router';
import { IDX } from '../../data/site';

/** pages() in docs/prototypes/review.html: the review-only index of every screen. */
@Component({
  selector: 'nm-pages-page',
  imports: [RouterLink],
  host: { style: 'display:contents' },
  template: `
    <h1 class="h1" tabindex="-1">All pages in this preview</h1>
    <p class="sub">{{ n }} screens. Tap one to open it. P numbers match the page list in the site story. This list is for review only and is not part of the site.</p>
    <div class="idx">
      @for (g of IDX; track $index) {
        <section><h2>{{ g[0] }}</h2>
          @for (it of g[1]; track $index) {
            <a [routerLink]="it[2]" [queryParams]="it[3] || null"><small>{{ it[0] }}</small>{{ it[1] }}</a>
          }
        </section>
      }
    </div>`,
})
export class PagesPage {
  IDX = IDX;
  n = IDX.reduce((a, g) => a + g[1].length, 0);
}
