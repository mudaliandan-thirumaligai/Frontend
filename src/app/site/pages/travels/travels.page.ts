import { Component, computed, inject, input } from '@angular/core';
import { SiteService } from '../../site.service';
import { num } from '../../data/site';
import { StaysStore, monOf, range } from '../../data/stays.store';
import { PagerComponent, pageOf } from '../../ui/pager.component';

/** travels() in docs/prototypes/review.html. */
@Component({
  selector: 'nm-travels-page',
  imports: [PagerComponent],
  host: { style: 'display:contents' },
  template: `
    <h1 class="h1" tabindex="-1">Swamy's earlier travels</h1><p class="sub">For anyone who wants to look back. Where Swamy is now is on the Swamy page.</p>
    <div class="list">
      @for (s of shown(); track s.id) {
        <div class="ev"><span class="date"><b style="font-size:17px">{{ monOf(s.a) }}</b><small>{{ s.a.slice(0, 4) }}</small></span><span><span class="t">{{ s.place }}</span><span class="x">{{ range(s) }}</span></span></div>
      } @empty { <p class="sub">{{ stays.status() === 'loading' ? 'Loading…' : stays.status() === 'error' ? 'The travels could not be loaded.' : 'No earlier travels are listed yet.' }}</p> }
    </div>
    <nm-pager [total]="stays.past().length" [per]="site.per()" [page]="page()" />`,
})
export class TravelsPage {
  site = inject(SiteService);
  stays = inject(StaysStore);
  page = input(0, { transform: num });
  shown = computed(() => pageOf(this.stays.past(), this.site.per(), this.page()));
  monOf = monOf;
  range = range;
}
