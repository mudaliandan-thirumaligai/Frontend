import { Component, computed, inject, input, numberAttribute, signal } from '@angular/core';
import { Router, RouterLink } from '@angular/router';
import { AdminUi } from '../admin-ui.service';
import { AdminData } from '../data/admin-data';
import { dayOf, dd, mon, timeOf } from '../data/dates';
import { AdEvent, levelName, levelTag } from '../data/types';
import { AdIconComponent } from '../ui/ad-icon.component';
import { FieldComponent } from '../ui/field.component';
import { StateComponent } from '../ui/state.component';
import { PagerComponent, pageOf } from '../../site/ui/pager.component';
import { SegTabsComponent } from '../../site/ui/seg-tabs.component';

/** events() in docs/prototypes/admin.html, with the finished ones under a second tab. */
@Component({
  selector: 'ad-utsavams',
  imports: [RouterLink, AdIconComponent, FieldComponent, StateComponent, PagerComponent, SegTabsComponent],
  host: { style: 'display:contents' },
  template: `
    <div class="row sp"><h1 class="h1" tabindex="-1">Utsavams</h1><a class="btn pri" routerLink="/admin/utsavams/new"><ad-icon name="plus" />Add an utsavam</a></div>
    <nm-tabs [names]="['Coming up', 'Past']" [sel]="tab()" label="Utsavams" />
    <ad-state [of]="data.events">
      @if (tab()) { <ad-field label="Search by name" type="search" [value]="q()" (valueChange)="search($event)" /> }
      @else if (list().length) { <p class="sub">Soonest first. Tap one to change it.</p> }
      @if (list().length) {
        <div class="list" [style.gap.px]="ui.desktop() ? null : 4">
          @for (e of shown(); track e._id) {
            <a class="ev" [routerLink]="['/admin/utsavams', e.eventNumber]">
              <span class="date"><b>{{ dd(day(e)) }}</b><small>{{ mon(day(e)) }}</small></span>
              <span style="min-width:0">
                <span class="tag" [class]="levelTag(e.eventLevel)">{{ levelName(e.eventLevel) }}@if (tab()) { · {{ day(e).slice(0, 4) }} }</span>
                <span class="t" style="display:-webkit-box;-webkit-line-clamp:2;-webkit-box-orient:vertical;overflow:hidden">{{ e.name }}</span>
                <span class="x" style="display:-webkit-box;-webkit-line-clamp:1;-webkit-box-orient:vertical;overflow:hidden">{{ e.location }}</span>
                @if (!tab()) { <span class="flags">@for (f of missing(e); track f) { <span class="flag">{{ f }}</span> } @empty { <span class="flag good">Complete</span> }</span> }
              </span>
            </a>
          }
        </div>
        <nm-pager [total]="list().length" [per]="per()" [page]="page()" />
      } @else if (tab() && q().trim()) {
        <div class="card"><b>No past utsavam has that name.</b><p class="sub">Try a shorter part of the name.</p></div>
      } @else {
        <div class="card"><b>{{ tab() ? 'No past utsavams yet.' : 'Nothing is coming up yet.' }}</b><p class="sub">{{ tab() ? 'They move here by themselves when they are over.' : 'Add the next utsavam when you know its day.' }}</p></div>
      }
    </ad-state>`,
})
export class AdminUtsavamsPage {
  ui = inject(AdminUi);
  data = inject(AdminData);
  private router = inject(Router);
  tab = input(0, { transform: (v: unknown) => (numberAttribute(v, 0) ? 1 : 0) });
  page = input(0, { transform: (v: unknown) => numberAttribute(v, 0) });
  q = signal('');
  per = computed(() => (!this.ui.desktop() ? 4 : this.tab() ? 6 : 8));
  list = computed(() => {
    const q = this.q().trim().toLowerCase();
    return this.tab() ? this.data.past().filter(e => e.name.toLowerCase().includes(q)) : this.data.coming();
  });
  shown = computed(() => pageOf(this.list(), this.per(), this.page()));
  dd = dd;
  mon = mon;
  levelName = levelName;
  levelTag = levelTag;
  day = (e: AdEvent) => dayOf(e.startDate);

  constructor() { this.data.events.load(); }

  /** What visitors still miss. A time is only expected when it is one day. */
  missing(e: AdEvent) {
    const one = dayOf(e.startDate) === dayOf(e.endDate || e.startDate);
    return [one && !timeOf(e.startDate) ? 'No time yet' : '', e.pathirikai ? '' : 'No invitation yet'].filter(Boolean);
  }
  search(q: string) {
    this.q.set(q);
    if (this.page()) this.router.navigate([], { queryParams: { page: null }, queryParamsHandling: 'merge', replaceUrl: true });
  }
}
