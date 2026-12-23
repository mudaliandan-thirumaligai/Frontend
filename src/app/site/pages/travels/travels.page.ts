import { Component, computed, inject, input } from '@angular/core';
import { num } from '../../data/site';
import { ScheduleStore } from '../../data/schedule.store';
import { PagerComponent, pageOf } from '../../ui/pager.component';

/** travels() in docs/prototypes/review.html. */
@Component({
  selector: 'nm-travels-page',
  imports: [PagerComponent],
  host: { style: 'display:contents' },
  template: `
    <h1 class="h1" tabindex="-1">Swamy's earlier travels</h1><p class="sub">For anyone who wants to look back. Where Swamy is now is on the Swamy page.</p>
    @if (sched.status() === 'loading') {<p class="sub">Loading Swamy's travels…</p>}
    @if (sched.status() === 'error') {<p class="sub">Swamy's travels could not be loaded. Please try again later.</p>}
    @if (sched.status() === 'ok') {
      <div class="list">
        @for (s of shown(); track s.id) {
          <div class="ev"><span class="date"><b style="font-size:17px">{{ s.mon }}</b><small>{{ s.year }}</small></span><span><span class="t">{{ s.place }}</span><span class="x">{{ s.when }}</span></span></div>
        } @empty {<p class="sub">No earlier travels are listed yet.</p>}
      </div>
      <nm-pager [total]="sched.past().length" [per]="5" [page]="page()" prev="Newer" next="Older" />
    }`,
})
export class TravelsPage {
  sched = inject(ScheduleStore);
  page = input(0, { transform: num });
  shown = computed(() => pageOf(this.sched.past(), 5, this.page()));
}
