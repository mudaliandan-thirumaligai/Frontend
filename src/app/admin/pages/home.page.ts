import { Component, computed, effect, inject, untracked } from '@angular/core';
import { NgTemplateOutlet } from '@angular/common';
import { RouterLink } from '@angular/router';
import { AdminUi } from '../admin-ui.service';
import { AdminApi } from '../data/admin-api';
import { AdminData, Res } from '../data/admin-data';
import { dayOf, fmt, timeOf, todayYmd } from '../data/dates';
import { Paged, Person } from '../data/types';
import { StateComponent } from '../ui/state.component';
import { dayEvent } from './day.page';
import { RequestRowComponent, requestsChanged } from './request-row.component';

/** What is waiting, what the site shows today, and the ways to add. home() in docs/prototypes/admin.html. */
@Component({
  selector: 'ad-home',
  imports: [NgTemplateOutlet, RouterLink, StateComponent, RequestRowComponent],
  host: { style: 'display:contents' },
  template: `
    <ng-template #waiting>
      <ad-state [of]="top">
        <div class="col" style="gap:8px;flex:none">
          @for (r of rows(); track r._id) { <a class="ev" [routerLink]="['/admin/requests', r._id]"><ad-request-row [r]="r" /></a> }
          @empty { <div class="card"><b>All requests are done.</b><p class="sub">New ones will show here.</p></div> }
        </div>
      </ad-state>
      @if (data.needs().length; as n) { <a class="new" style="flex:none" routerLink="/admin/photos/details"><span>{{ n === 1 ? '1 photo needs' : n + ' photos need' }} a check: when, where and what</span><b style="flex:none">Check →</b></a> }
      @if (missing(); as n) { <a class="new" style="flex:none" routerLink="/admin/utsavams"><span>{{ n === 1 ? '1 utsavam is' : n + ' utsavams are' }} missing a time or an invitation</span><b style="flex:none">Complete →</b></a> }
    </ng-template>
    <ng-template #add>
      <h2 [style.font-size.px]="ui.desktop() ? 24 : 19">Add something</h2>
      <div class="doors main4">
        <a class="door" routerLink="/admin/utsavams/new"><span class="t">Utsavam</span><span class="x">Date, place, invitation</span></a>
        <a class="door" routerLink="/admin/photos/new"><span class="t">Photos</span><span class="x">With when and where</span></a>
        <a class="door" routerLink="/admin/swamy/new"><span class="t">Swamy's stay</span><span class="x">Where he goes next</span></a>
        <a class="door" routerLink="/admin/documents"><span class="t">Document</span><span class="x">Invitation, book, paper</span></a>
      </div>
    </ng-template>
    <ng-template #now>
      <div class="dark">
        <div class="eyebrow"><span>On the site today</span><span>{{ today }}</span></div>
        @for (x of site(); track x.what) {
          <div class="row sp" style="flex-wrap:nowrap" [style.padding]="ui.desktop() ? '8px 0' : '4px 0'" [style.border-top]="$first ? null : '1px solid #ffffff33'">
            @if (x.of.value() !== null) {
              <span style="line-height:1.3;min-width:0;overflow-wrap:anywhere"><b style="font-weight:600">{{ x.t }}</b><br><span style="font-size:15px;color:#e3eff8">{{ x.s }}</span></span>
              <a class="btn out" style="min-height:44px;padding:0 12px;flex:none" [routerLink]="x.to">{{ x.go }}<span class="vh"> {{ x.what }}</span></a>
            } @else if (x.of.status() === 'error') {
              <span style="line-height:1.3"><b style="font-weight:600">{{ x.what }}</b><br><span style="font-size:15px;color:#e3eff8">This couldn't be loaded.</span></span>
              <button class="btn out" type="button" style="min-height:44px;padding:0 12px;flex:none" (click)="x.of.load()">Try again<span class="vh"> {{ x.what }}</span></button>
            } @else { <span style="font-size:15px;color:#e3eff8">{{ x.what }}: Loading…</span> }
          </div>
        }
      </div>
    </ng-template>

    @if (ui.desktop()) {
      <div class="hgrid">
        <div class="col"><h1 class="h1" tabindex="-1">Vanakkam</h1>@if (count()) { <p class="sub">{{ count() }} for you.</p> }<ng-container [ngTemplateOutlet]="now" /></div>
        <div class="col">
          <div class="row sp"><h2 style="font-size:24px">Waiting for you</h2><a class="link more" routerLink="/admin/requests">See all requests</a></div>
          <ng-container [ngTemplateOutlet]="waiting" /><ng-container [ngTemplateOutlet]="add" />
        </div>
      </div>
    } @else {
      <h1 class="h1" tabindex="-1">{{ count() || 'Waiting for you' }}</h1>
      <ng-container [ngTemplateOutlet]="waiting" /><ng-container [ngTemplateOutlet]="add" /><ng-container [ngTemplateOutlet]="now" />
    }`,
})
export class AdminHomePage {
  ui = inject(AdminUi);
  data = inject(AdminData);
  private api = inject(AdminApi);
  today = fmt(todayYmd());

  /** The requests that have waited longest. */
  top = new Res(() => this.api.get<Paged<Person>>('/contact', { status: 'open', limit: this.ui.desktop() ? 3 : 2 }));
  rows = computed(() => this.top.value()?.data ?? []);
  /** "3 requests are waiting"; empty until the number is known. */
  count = computed(() => {
    const n = this.data.waiting.value()?.total;
    return n === undefined ? '' : n === 0 ? 'Nothing is waiting' : n === 1 ? '1 request is waiting' : n + ' requests are waiting';
  });
  /** Coming utsavams without an invitation, or of one day and without a time. */
  missing = computed(() => this.data.coming().filter(e => !e.pathirikai || (dayOf(e.startDate) === dayOf(e.endDate || e.startDate) && !timeOf(e.startDate))).length);
  /** What visitors see: a great day needs an event listed for today, a thirunakshatram an event or an Acharya. */
  private kind = computed(() => {
    const auto = this.data.day.value()?.kind === 'auto', k = auto ? this.data.today.value()?.kind : this.data.day.value()?.kind, events = this.data.events.value();
    if (k !== 'star' && k !== 'big') return { t: 'A normal day', s: auto ? 'Chosen by the calendar' : "Shows today's prayers" };
    const t = k === 'star' ? 'A thirunakshatram' : 'A great day';
    if (!events) return { t, s: 'Chosen for today' };
    const name = dayEvent(k, events)?.name || (k === 'star' && this.data.star());
    return name ? { t, s: name } : { t: 'A normal day', s: `“${t}” is chosen, but nothing is listed for it today` };
  });
  /** The rows of "On the site today"; the phone leaves out the next utsavam, as in the prototype. */
  site = computed(() => {
    const d = this.data, s = d.now(), e = d.coming()[0];
    return [
      { what: 'Kind of day', of: d.day as Res<unknown>, ...this.kind(), to: '/admin/day', go: 'Change' },
      { what: 'Where Swamy is', of: d.stays as Res<unknown>, t: s ? 'Swamy is in ' + s.place : 'Where Swamy is now', s: s ? 'Till ' + fmt(dayOf(s.endDate)) : 'Not filled in', to: '/admin/swamy', go: s ? 'Change' : 'Fill in' },
      { what: 'Next utsavam', of: d.events as Res<unknown>, t: e ? 'Next: ' + e.name : 'Next utsavam', s: e ? fmt(dayOf(e.startDate)) : 'None listed yet', to: '/admin/utsavams/' + (e ? e.eventNumber : 'new'), go: e ? 'Change' : 'Add' },
    ].slice(0, this.ui.desktop() ? 3 : 2);
  });

  constructor() {
    for (const r of [this.data.photos, this.data.events, this.data.stays, this.data.day, this.data.today]) r.load();
    effect(() => { requestsChanged(); this.ui.desktop(); untracked(() => this.top.load()); });
  }
}
