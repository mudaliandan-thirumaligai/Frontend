import { Component, computed, effect, inject, untracked } from '@angular/core';
import { AdminText } from '../data/admin-text';
import { TranslocoPipe } from '@jsverse/transloco';
import { NgTemplateOutlet } from '@angular/common';
import { RouterLink } from '@angular/router';
import { AdminUi } from '../admin-ui.service';
import { AdminApi } from '../data/admin-api';
import { AdminData, Res } from '../data/admin-data';
import { addDays, dayOf, fmt, monthOf, timeOf, todayYmd } from '../data/dates';
import { Paged, Person } from '../data/types';
import { StateComponent } from '../ui/state.component';
import { dayEvent } from './day.page';
import { RequestRowComponent, requestsChanged } from './request-row.component';

/** What is waiting, what the site shows today, and the ways to add. home() in docs/prototypes/admin.html. */
@Component({
  selector: 'ad-home',
  imports: [NgTemplateOutlet, RouterLink, StateComponent, RequestRowComponent, TranslocoPipe],
  host: { style: 'display:contents' },
  template: `
    <ng-template #waiting>
      <ad-state [of]="top">
        <div class="col" style="gap:8px;flex:none">
          @for (r of rows(); track r._id) { <a class="ev" [routerLink]="['/admin/requests', r._id]"><ad-request-row [r]="r" /></a> }
          @empty { <div class="card"><b>{{ 'admin.home.allDone' | transloco }}</b><p class="sub">{{ 'admin.home.newHere' | transloco }}</p></div> }
        </div>
      </ad-state>
      @if (data.needs().length; as n) { <a class="new" style="flex:none" routerLink="/admin/photos/details"><span>{{ (n === 1 ? 'admin.home.needOne' : 'admin.home.needMany') | transloco:{ n: n } }}</span><b style="flex:none">{{ 'admin.home.check' | transloco }}</b></a> }
      @if (missing(); as n) { <a class="new" style="flex:none" routerLink="/admin/utsavams"><span>{{ (n === 1 ? 'admin.home.missingOne' : 'admin.home.missingMany') | transloco:{ n: n } }}</span><b style="flex:none">{{ 'admin.home.complete' | transloco }}</b></a> }
    </ng-template>
    <ng-template #add>
      <h2 [style.font-size.px]="ui.desktop() ? 24 : 19">{{ 'admin.home.addSomething' | transloco }}</h2>
      <div class="doors main4">
        <a class="door" routerLink="/admin/utsavams/new"><span class="t">{{ 'admin.home.utsavam' | transloco }}</span><span class="x">{{ 'admin.home.utsavamSub' | transloco }}</span></a>
        <a class="door" routerLink="/admin/videos/new"><span class="t">{{ 'admin.home.video' | transloco }}</span><span class="x">{{ 'admin.home.videoSub' | transloco }}</span></a>
        <a class="door" routerLink="/admin/photos/new"><span class="t">{{ 'admin.nav.photos' | transloco }}</span><span class="x">{{ 'admin.home.photosSub' | transloco }}</span></a>
        <a class="door" routerLink="/admin/swamy/new"><span class="t">{{ 'admin.home.stay' | transloco }}</span><span class="x">{{ 'admin.home.staySub' | transloco }}</span></a>
        <a class="door" routerLink="/admin/documents"><span class="t">{{ 'admin.home.document' | transloco }}</span><span class="x">{{ 'admin.home.documentSub' | transloco }}</span></a>
      </div>
    </ng-template>
    <ng-template #plan>
      <a class="dark planc" routerLink="/admin/utsavams/plan"><span><span class="eyebrow">{{ 'admin.home.nextMonth' | transloco }}</span><b>{{ planned() }}</b></span><span class="btn wht">{{ 'admin.nav.plan' | transloco }}</span></a>
    </ng-template>
    <ng-template #now>
      <div class="dark">
        <div class="eyebrow"><span>{{ 'admin.home.onSiteToday' | transloco }}</span><span>{{ today() }}</span></div>
        @for (x of site(); track x.what) {
          <div class="row sp" style="flex-wrap:nowrap" [style.padding]="ui.desktop() ? '8px 0' : '4px 0'" [style.border-top]="$first ? null : '1px solid #ffffff33'">
            @if (x.of.value() !== null) {
              <span style="line-height:1.3;min-width:0;overflow-wrap:anywhere"><b style="font-weight:600">{{ x.t }}</b><br><span style="font-size:15px;color:#e3eff8">{{ x.s }}</span></span>
              <a class="btn out" style="min-height:44px;padding:0 12px;flex:none" [routerLink]="x.to">{{ x.go }}<span class="vh"> {{ x.what }}</span></a>
            } @else if (x.of.status() === 'error') {
              <span style="line-height:1.3"><b style="font-weight:600">{{ x.what }}</b><br><span style="font-size:15px;color:#e3eff8">{{ 'admin.common.loadFailed' | transloco }}</span></span>
              <button class="btn out" type="button" style="min-height:44px;padding:0 12px;flex:none" (click)="x.of.load()">{{ 'admin.common.tryAgain' | transloco }}<span class="vh"> {{ x.what }}</span></button>
            } @else { <span style="font-size:15px;color:#e3eff8">{{ 'admin.home.loadingWhat' | transloco:{ what: x.what } }}</span> }
          </div>
        }
      </div>
    </ng-template>

    @if (ui.desktop()) {
      <div class="hgrid">
        <div class="col"><h1 class="h1" tabindex="-1">{{ 'admin.home.vanakkam' | transloco }}</h1>@if (count()) { <p class="sub">{{ 'admin.home.forYou' | transloco:{ count: count() } }}</p> }<ng-container [ngTemplateOutlet]="plan" /><ng-container [ngTemplateOutlet]="now" /></div>
        <div class="col">
          <div class="row sp"><h2 style="font-size:24px">{{ 'admin.home.waitingForYou' | transloco }}</h2><a class="link more" routerLink="/admin/requests">{{ 'admin.home.seeAll' | transloco }}</a></div>
          <ng-container [ngTemplateOutlet]="waiting" /><ng-container [ngTemplateOutlet]="add" />
        </div>
      </div>
    } @else {
      <h1 class="h1" tabindex="-1">{{ count() || ('admin.home.waitingForYou' | transloco) }}</h1>
      <ng-container [ngTemplateOutlet]="waiting" /><ng-container [ngTemplateOutlet]="plan" /><ng-container [ngTemplateOutlet]="add" /><ng-container [ngTemplateOutlet]="now" />
    }`,
})
export class AdminHomePage {
  ui = inject(AdminUi);
  data = inject(AdminData);
  private api = inject(AdminApi);
  private t = inject(AdminText).t;
  private loc = inject(AdminText).loc;
  today = computed(() => fmt(todayYmd()));

  /** The requests that have waited longest. */
  top = new Res(() => this.api.get<Paged<Person>>('/contact', { status: 'open', limit: this.ui.desktop() ? 3 : 2 }));
  rows = computed(() => this.top.value()?.data ?? []);
  /** "3 requests are waiting"; empty until the number is known. */
  count = computed(() => {
    const n = this.data.waiting.value()?.total;
    return n === undefined ? '' : this.t(n === 0 ? 'home.nothingWaiting' : n === 1 ? 'home.oneWaiting' : 'home.manyWaiting', { n });
  });
  /** Coming utsavams without an invitation, or of one day and without a time. */
  missing = computed(() => this.data.coming().filter(e => !e.pathirikai || (dayOf(e.startDate) === dayOf(e.endDate || e.startDate) && !timeOf(e.startDate))).length);
  /** "January 2027 has 2 utsavams so far"; only the month until they are loaded. */
  planned = computed(() => {
    const month = addDays(todayYmd().slice(0, 7) + '-28', 7).slice(0, 7), list = this.data.events.value();
    if (!list) return monthOf(month);
    const n = list.filter(e => dayOf(e.startDate).slice(0, 7) <= month && dayOf(e.endDate || e.startDate).slice(0, 7) >= month).length;
    return this.t(n === 0 ? 'home.plannedNone' : n === 1 ? 'home.plannedOne' : 'home.plannedMany', { month: monthOf(month), n });
  });
  /** What visitors see: a great day needs an event listed for today, a thirunakshatram an event or an Acharya. */
  private kind = computed(() => {
    const auto = this.data.day.value()?.kind === 'auto', k = auto ? this.data.today.value()?.kind : this.data.day.value()?.kind, events = this.data.events.value();
    if (k !== 'star' && k !== 'big') return { t: this.t('enums.day.norm'), s: this.t(auto ? 'home.byCalendar' : 'home.prayers') };
    const t = this.t('enums.day.' + k);
    if (!events) return { t, s: this.t('home.chosenToday') };
    const name = this.loc(dayEvent(k, events)?.name) || (k === 'star' && this.data.star());
    return name ? { t, s: name } : { t: this.t('enums.day.norm'), s: this.t('home.nothingListed', { kind: t }) };
  });
  /** The rows of "On the site today"; the phone leaves out the next utsavam, as in the prototype. */
  site = computed(() => {
    const d = this.data, s = d.now(), e = d.coming()[0];
    return [
      { what: this.t('home.kindOfDay'), of: d.day as Res<unknown>, ...this.kind(), to: '/admin/day', go: this.t('common.change') },
      { what: this.t('common.whereSwamy'), of: d.stays as Res<unknown>, t: s ? this.t('home.swamyIn', { place: this.loc(s.place) }) : this.t('home.whereNow'), s: s ? this.t('home.tillDate', { date: fmt(dayOf(s.endDate)) }) : this.t('home.notFilled'), to: '/admin/swamy', go: this.t(s ? 'common.change' : 'home.fillIn') },
      { what: this.t('home.nextUtsavam'), of: d.events as Res<unknown>, t: e ? this.t('home.nextName', { name: this.loc(e.name) }) : this.t('home.nextUtsavam'), s: e ? fmt(dayOf(e.startDate)) : this.t('home.noneListed'), to: '/admin/utsavams/' + (e ? e.eventNumber : 'new'), go: this.t(e ? 'common.change' : 'common.add') },
    ].slice(0, this.ui.desktop() ? 3 : 2);
  });

  constructor() {
    for (const r of [this.data.photos, this.data.events, this.data.stays, this.data.day, this.data.today]) r.load();
    effect(() => { requestsChanged(); this.ui.desktop(); untracked(() => this.top.load()); });
  }
}
