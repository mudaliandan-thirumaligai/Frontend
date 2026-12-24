import { Component, computed, inject, input, numberAttribute, signal } from '@angular/core';
import { AdminText } from '../data/admin-text';
import { TranslocoPipe } from '@jsverse/transloco';
import { Router, RouterLink } from '@angular/router';
import { AdminUi } from '../admin-ui.service';
import { AdminData } from '../data/admin-data';
import { dayOf, dd, mon, timeOf } from '../data/dates';
import { AdEvent, levelName, levelTag } from '../data/types';
import { AdIconComponent } from '../ui/ad-icon.component';
import { FieldComponent } from '../ui/field.component';
import { StateComponent } from '../ui/state.component';
import { PagerComponent, pageOf } from '../../site/ui/pager.component';
import { LocalizedPipe } from '../../shared/i18n/localized';
import { halfDone, words } from '../data/lang';

/** events() in docs/prototypes/admin.html, with the finished ones under a second tab. */
@Component({
  selector: 'ad-utsavams',
  imports: [RouterLink, AdIconComponent, FieldComponent, StateComponent, PagerComponent, LocalizedPipe, TranslocoPipe],
  host: { style: 'display:contents' },
  template: `
    <div class="row sp"><h1 class="h1" tabindex="-1">{{ 'admin.utsavams.title' | transloco }}</h1><a class="btn pri" routerLink="/admin/utsavams/new"><ad-icon name="plus" />{{ 'admin.utsavams.add' | transloco }}</a></div>
    <nav class="seg" style="display:grid" [attr.aria-label]="('admin.utsavams.title' | transloco)">
      @for (n of ['coming', 'past']; track n) { <a [class.on]="$index === tab()" [attr.aria-current]="$index === tab() ? 'page' : null" routerLink="/admin/utsavams" [queryParams]="{ tab: $index || null }" replaceUrl>{{ 'admin.utsavams.' + n | transloco }}</a> }
      <a routerLink="/admin/utsavams/plan">{{ 'admin.nav.plan' | transloco }}</a>
    </nav>
    <ad-state [of]="data.events">
      @if (tab()) { <ad-field [label]="('admin.utsavams.searchName' | transloco)" type="search" [value]="q()" (valueChange)="search($event)" /> }
      @else if (list().length) { <p class="sub">{{ 'admin.utsavams.soonest' | transloco }}</p> }
      @if (list().length) {
        <div class="list" [style.gap.px]="ui.desktop() ? null : 4">
          @for (e of shown(); track e._id) {
            <a class="ev" [routerLink]="['/admin/utsavams', e.eventNumber]">
              <span class="date"><b>{{ dd(day(e)) }}</b><small>{{ mon(day(e)) }}</small></span>
              <span style="min-width:0">
                <span class="tag" [class]="levelTag(e.eventLevel)">{{ 'admin.' + levelName(e.eventLevel) | transloco }}@if (tab()) { · {{ day(e).slice(0, 4) }} }</span>
                <span class="t" style="display:-webkit-box;-webkit-line-clamp:2;-webkit-box-orient:vertical;overflow:hidden">{{ e.name | localized }}</span>
                <span class="x" style="display:-webkit-box;-webkit-line-clamp:1;-webkit-box-orient:vertical;overflow:hidden">{{ e.location | localized }}</span>
                @if (!tab()) { <span class="flags">@for (f of missing(e); track f) { <span class="flag">{{ f }}</span> } @empty { <span class="flag good">{{ 'admin.utsavams.complete' | transloco }}</span> }</span> }
              </span>
            </a>
          }
        </div>
        <nm-pager [total]="list().length" [per]="per()" [page]="page()" />
      } @else if (tab() && q().trim()) {
        <div class="card"><b>{{ 'admin.utsavams.noMatch' | transloco }}</b><p class="sub">{{ 'admin.utsavams.shorter' | transloco }}</p></div>
      } @else {
        <div class="card"><b>{{ (tab() ? 'admin.utsavams.noPast' : 'admin.utsavams.noComing') | transloco }}</b><p class="sub">{{ (tab() ? 'admin.utsavams.moveHere' : 'admin.utsavams.addNext') | transloco }}</p></div>
      }
    </ad-state>`,
})
export class AdminUtsavamsPage {
  ui = inject(AdminUi);
  data = inject(AdminData);
  private router = inject(Router);
  private t = inject(AdminText).t;
  tab = input(0, { transform: (v: unknown) => (numberAttribute(v, 0) ? 1 : 0) });
  page = input(0, { transform: (v: unknown) => numberAttribute(v, 0) });
  q = signal('');
  per = computed(() => (!this.ui.desktop() ? 4 : this.tab() ? 6 : 8));
  list = computed(() => {
    const q = this.q().trim().toLowerCase();
    return this.tab() ? this.data.past().filter(e => words(e.name).toLowerCase().includes(q)) : this.data.coming();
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
    return [one && !timeOf(e.startDate) ? this.t('utsavams.noTime') : '', e.pathirikai ? '' : this.t('utsavams.noInvite'), halfDone('ta', [e.name, e.location, e.description]) ? this.t('entry.taMissing') : ''].filter(Boolean);
  }
  search(q: string) {
    this.q.set(q);
    if (this.page()) this.router.navigate([], { queryParams: { page: null }, queryParamsHandling: 'merge', replaceUrl: true });
  }
}
