import { Component, computed, inject, input, numberAttribute, signal } from '@angular/core';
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

/** swamy() in docs/prototypes/admin.html: the stay of today, the next ones, and the earlier ones behind a link. */
@Component({
  selector: 'ad-swamy',
  imports: [NgTemplateOutlet, RouterLink, AdIconComponent, StateComponent, PagerComponent],
  host: { style: 'display:contents' },
  template: `
    <div class="row sp"><h1 class="h1" tabindex="-1">Where Swamy is</h1><a class="btn pri" routerLink="/admin/swamy/new"><ad-icon name="plus" />Add a stay</a></div>
    <ng-template #rows>
      <div class="col" style="gap:8px">
        <div class="row sp"><h2 style="font-size:20px">{{ tab() ? 'Earlier' : 'Next' }}</h2><a class="textlink" routerLink="/admin/swamy" [queryParams]="{ tab: tab() ? null : 1 }">{{ tab() ? 'Now and next' : 'Earlier stays' }}</a></div>
        @for (s of shown(); track s._id) {
          <a class="ev" [routerLink]="['/admin/swamy', s._id]"><span class="date"><b>{{ dd(day(s.startDate)) }}</b><small>{{ mon(day(s.startDate)) }}</small></span><span style="min-width:0"><span class="t">{{ s.place }}</span><span class="x">{{ span(day(s.startDate), day(s.endDate)) }}</span></span></a>
        } @empty { <div class="card"><b>{{ tab() ? 'No earlier stays yet.' : 'No next stay yet.' }}</b>@if (!tab()) { <p class="sub">Add it when you know where he goes next.</p> }</div> }
        <nm-pager [total]="list().length" [per]="per()" [page]="page()" />
        @if (!tab()) { <p class="sub">The site changes by itself on these dates.</p> }
      </div>
    </ng-template>
    <ad-state [of]="data.stays">
      <div [class]="ui.desktop() ? 'cols' : 'col'">
        @if (ui.desktop() || !tab()) {
          @if (now(); as s) {
            <div class="dark" style="align-self:start;width:100%"><div class="eyebrow"><span>Now, on the site</span></div><h2>{{ s.place }}</h2><p>Till {{ fmt(day(s.endDate)) }}</p><div class="row" style="margin-top:10px"><button class="btn wht" type="button" [disabled]="busy()" (click)="left(s)">{{ busy() ? 'Saving…' : 'He has left early' }}</button><a class="btn out" [routerLink]="['/admin/swamy', s._id]">Change<span class="vh"> this stay</span></a></div></div>
          } @else {
            <div class="card col" style="align-self:start;width:100%"><b>No stay is written for today.</b><p class="sub">Visitors are asked to call and ask where he is.</p><div class="row"><a class="btn pri" routerLink="/admin/swamy/new">Add where he is now</a></div></div>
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
      if (await this.ui.ask(`His stay in ${s.place} only starts today, so it can't end yesterday. Delete it instead?`, 'Delete it')) await this.run(() => this.api.delete(path), `The stay in ${s.place} is deleted.`);
      return;
    }
    if (!(await this.ui.ask(`Has Swamy left ${s.place}? His stay there will end yesterday, ${fmt(addDays(today, -1))}.`, 'He has left', 'Not yet'))) return;
    await this.run(() => this.api.patch(path, { endDate: addDays(today, -1) }), `His stay in ${s.place} has ended.`, () => this.run(() => this.api.patch(path, { endDate: s.endDate }), `Swamy is in ${s.place} again.`));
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
