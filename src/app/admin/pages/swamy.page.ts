import { Component, computed, inject, input, numberAttribute, signal } from '@angular/core';
import { AdminText } from '../data/admin-text';
import { TranslocoPipe } from '@jsverse/transloco';
import { NgTemplateOutlet } from '@angular/common';
import { RouterLink } from '@angular/router';
import { AdminUi } from '../admin-ui.service';
import { AdminApi } from '../data/admin-api';
import { AdminData } from '../data/admin-data';
import { addDays, dayOf, dd, fmt, mon, span, todayYmd } from '../data/dates';
import { Stay } from '../data/types';
import { AdIconComponent } from '../ui/ad-icon.component';
import { StateComponent } from '../ui/state.component';
import { PagerComponent, pageOf } from '../../site/ui/pager.component';
import { LocalizedPipe } from '../../shared/i18n/localized';

/** swamy() in docs/prototypes/admin.html: the stay of today, the next ones, and the earlier ones behind a link. */
@Component({
  selector: 'ad-swamy',
  imports: [NgTemplateOutlet, RouterLink, AdIconComponent, StateComponent, PagerComponent, LocalizedPipe, TranslocoPipe],
  host: { style: 'display:contents' },
  template: `
    <div class="row sp"><h1 class="h1" tabindex="-1">{{ 'admin.common.whereSwamy' | transloco }}</h1><a class="btn pri" routerLink="/admin/swamy/new"><ad-icon name="plus" />{{ 'admin.swamy.addStay' | transloco }}</a></div>
    <ng-template #rows>
      <div class="col" style="gap:8px">
        <div class="row sp"><h2 style="font-size:20px">{{ (tab() ? 'admin.swamy.earlier' : 'admin.swamy.next') | transloco }}</h2><a class="textlink" routerLink="/admin/swamy" [queryParams]="{ tab: tab() ? null : 1 }">{{ (tab() ? 'admin.swamy.nowNext' : 'admin.swamy.earlierStays') | transloco }}</a></div>
        @for (s of shown(); track s._id) {
          <a class="ev" [routerLink]="['/admin/swamy', s._id]"><span class="date"><b>{{ dd(day(s.startDate)) }}</b><small>{{ mon(day(s.startDate)) }}</small></span><span style="min-width:0"><span class="t">{{ s.place | localized }}</span><span class="x">{{ span(day(s.startDate), day(s.endDate)) }}</span></span></a>
        } @empty { <div class="card"><b>{{ (tab() ? 'admin.swamy.noEarlier' : 'admin.swamy.noNext') | transloco }}</b>@if (!tab()) { <p class="sub">{{ 'admin.swamy.addWhenKnown' | transloco }}</p> }</div> }
        <nm-pager [total]="list().length" [per]="per()" [page]="page()" />
        @if (!tab()) { <p class="sub">{{ 'admin.swamy.byDates' | transloco }}</p> }
      </div>
    </ng-template>
    <ad-state [of]="data.stays">
      <div [class]="ui.desktop() ? 'cols' : 'col'">
        @if (ui.desktop() || !tab()) {
          @if (now(); as s) {
            <div class="dark" style="align-self:start;width:100%"><div class="eyebrow"><span>{{ 'admin.swamy.nowOnSite' | transloco }}</span></div><h2>{{ s.place | localized }}</h2><p>{{ 'admin.home.tillDate' | transloco:{ date: fmt(day(s.endDate)) } }}</p><div class="row" style="margin-top:10px"><button class="btn wht" type="button" [disabled]="busy()" (click)="left(s)">{{ (busy() ? 'admin.common.saving' : 'admin.swamy.leftEarly') | transloco }}</button><a class="btn out" [routerLink]="['/admin/swamy', s._id]">{{ 'admin.common.change' | transloco }}<span class="vh">{{ 'admin.swamy.thisStay' | transloco }}</span></a></div></div>
          } @else {
            <div class="card col" style="align-self:start;width:100%"><b>{{ 'admin.swamy.noToday' | transloco }}</b><p class="sub">{{ 'admin.swamy.askCall' | transloco }}</p><div class="row"><a class="btn pri" routerLink="/admin/swamy/new">{{ 'admin.swamy.addNow' | transloco }}</a></div></div>
          }
        }
        <ng-container [ngTemplateOutlet]="rows" />
      </div>
    </ad-state>`,
})
export class AdminSwamyPage {
  ui = inject(AdminUi);
  data = inject(AdminData);
  private api = inject(AdminApi);
  private t = inject(AdminText).t;
  private loc = inject(AdminText).loc;
  tab = input(0, { transform: (v: unknown) => (numberAttribute(v, 0) ? 1 : 0) });
  page = input(0, { transform: (v: unknown) => numberAttribute(v, 0) });
  per = computed(() => (this.ui.desktop() ? 6 : 4));
  busy = signal(false);
  day = dayOf;
  dd = dd;
  mon = mon;
  fmt = fmt;
  span = span;

  private sorted = computed(() => [...(this.data.stays.value() ?? [])].sort((a, b) => (a.startDate < b.startDate ? -1 : 1)));
  /** On a travel day two stays cover today; the site shows the later one, and so do we. */
  now = computed(() => { const t = todayYmd(); return this.sorted().filter(s => dayOf(s.startDate) <= t && dayOf(s.endDate) >= t).pop(); });
  list = computed(() => {
    const t = todayYmd();
    return this.tab() ? this.sorted().filter(s => dayOf(s.endDate) < t).reverse() : this.sorted().filter(s => dayOf(s.endDate) >= t && s !== this.now());
  });
  shown = computed(() => pageOf(this.list(), this.per(), this.page()));

  constructor() { this.data.stays.load(); }

  async left(s: Stay) {
    const today = todayYmd(), path = '/schedule/' + s._id;
    if (dayOf(s.startDate) === today) {
      if (await this.ui.ask(this.t('swamy.startsToday', { place: this.loc(s.place) }), this.t('swamy.deleteIt'))) await this.run(() => this.api.delete(path), this.t('swamy.stayInDeleted', { place: this.loc(s.place) }));
      return;
    }
    if (!(await this.ui.ask(this.t('swamy.hasLeftAsk', { place: this.loc(s.place), date: fmt(addDays(today, -1)) }), this.t('swamy.hasLeft'), this.t('swamy.notYet')))) return;
    await this.run(() => this.api.patch(path, { endDate: addDays(today, -1) }), this.t('swamy.ended', { place: this.loc(s.place) }), () => this.run(() => this.api.patch(path, { endDate: s.endDate }), this.t('swamy.again', { place: this.loc(s.place) })));
  }

  private async run(call: () => Promise<unknown>, done: string, undo?: () => void) {
    if (this.busy()) return;
    this.busy.set(true);
    try { await call(); await this.data.stays.load(); this.ui.say(done, undo); }
    catch (e) { this.ui.say((e as Error).message); }
    this.busy.set(false);
    setTimeout(() => { if (document.activeElement === document.body) (document.querySelector('.nms.ad h1') as HTMLElement | null)?.focus(); });
  }
}
