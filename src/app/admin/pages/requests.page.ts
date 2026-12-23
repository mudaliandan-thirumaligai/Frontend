import { Component, computed, effect, inject, input, linkedSignal, signal, untracked } from '@angular/core';
import { TranslocoPipe } from '@jsverse/transloco';
import { NgTemplateOutlet } from '@angular/common';
import { Router, RouterLink } from '@angular/router';
import { SiteService } from '../../site/site.service';
import { PagerComponent } from '../../site/ui/pager.component';
import { AdminUi } from '../admin-ui.service';
import { AdminApi } from '../data/admin-api';
import { AdminData, Res } from '../data/admin-data';
import { AdminText } from '../data/admin-text';
import { dayOf, fmt } from '../data/dates';
import { Paged, Person, RequestKind } from '../data/types';
import { AdIconComponent } from '../ui/ad-icon.component';
import { StateComponent } from '../ui/state.component';
import { KINDS, RequestRowComponent, requestWhen, requestsChanged } from './request-row.component';

const TIP: Record<RequestKind, string> = {
  samashrayanam: 'requests.tipSamashrayanam',
  group: 'requests.tipGroup',
  message: 'requests.tipMessage',
  other: 'requests.tipOther',
};
/** Digits with the country code, for tel: and wa.me. A plain 10-digit number is Indian. */
const intl = (s = '') => { const d = s.replace(/\D/g, '').replace(/^0+/, ''); return d.length === 10 ? '91' + d : d; };

/** What people asked for: list and details side by side on a computer, one after the other on a phone. req() in docs/prototypes/admin.html. */
@Component({
  selector: 'ad-requests',
  imports: [NgTemplateOutlet, RouterLink, PagerComponent, AdIconComponent, StateComponent, RequestRowComponent, TranslocoPipe],
  host: { style: 'display:contents' },
  template: `
    <ng-template #listing>
      <div class="seg" role="group" [attr.aria-label]="('admin.requests.which' | transloco)" style="display:grid">
        <button type="button" style="min-height:44px" [attr.aria-pressed]="!done()" (click)="show(false)">{{ (total() === undefined ? 'admin.requests.waiting' : 'admin.requests.waitingN') | transloco:{ n: total() } }}</button>
        <button type="button" style="min-height:44px" [attr.aria-pressed]="done()" (click)="show(true)">{{ 'admin.requests.done' | transloco }}</button>
      </div>
      <ad-state [of]="list()">
        <div class="col" style="gap:8px;flex:none">
          @for (x of list().value()?.data; track x._id) {
            @if (ui.desktop()) { <button class="ev" type="button" [class.sel]="r()?._id === x._id" [attr.aria-pressed]="r()?._id === x._id" (click)="sel.set(x._id)"><ad-request-row [r]="x" /></button> }
            @else { <a class="ev" [routerLink]="['/admin/requests', x._id]" [queryParams]="place()"><ad-request-row [r]="x" /></a> }
          } @empty {
            <div class="card">@if (done()) { <b>{{ 'admin.requests.nothingYet' | transloco }}</b><p class="sub">{{ 'admin.requests.doneShowHere' | transloco }}</p> } @else { <b>{{ 'admin.home.allDone' | transloco }}</b><p class="sub">{{ 'admin.home.newHere' | transloco }}</p> }</div>
          }
        </div>
        <nm-pager [total]="list().value()?.total ?? 0" [per]="per()" [page]="page()" />
      </ad-state>
    </ng-template>
    <ng-template #detail>
      @if (r(); as r) {
        <div class="card col" style="flex:none">
          <div class="row sp"><span [class]="'tag ' + KINDS[r.kind ?? 'other'][1]">{{ 'admin.' + KINDS[r.kind ?? 'other'][0] | transloco }}</span><span class="stepn">{{ when(r, t) }}@if (r.status === 'done' && r.doneBy) {{{ 'admin.requests.by' | transloco:{ name: r.doneBy } }}}</span></div>
          <h2 id="ad-req" tabindex="-1" style="font-size:26px;overflow-wrap:anywhere">{{ r.name }}</h2>
          @if (words(r); as q) { <p class="serif" style="font-size:19px;line-height:1.5;white-space:pre-line;overflow-wrap:anywhere">{{ q }}</p> }
          <dl class="kv" style="background:var(--s1);overflow-wrap:anywhere">
            @for (d of facts(r); track d[0]) { <div style="font-size:15px"><dt>{{ 'admin.' + d[0] | transloco }}</dt><dd style="min-width:0">{{ d[1] }}</dd></div> }
          </dl>
          <div class="g2">
            @if (intl(r.mobile); as n) { <a class="btn sec" [href]="'tel:+' + n"><ad-icon name="phone" />{{ 'admin.common.call' | transloco }}</a> }
            @if (intl(r.whatsappNumber || r.mobile); as n) { <a class="btn sec" [href]="'https://wa.me/' + n" target="_blank" rel="noopener"><ad-icon name="chat" />{{ 'admin.common.whatsapp' | transloco }}</a> }
          </div>
          <!-- detail > 1: the second tap of a double tap must not land on the next request -->
          @if (r.status === 'done') { <button class="btn sec" type="button" [disabled]="busy()" (click)="$event.detail < 2 && mark(r, 'open')">{{ (busy() ? 'admin.common.saving' : 'admin.requests.putBack') | transloco }}</button> }
          @else {
            <p class="sub">{{ 'admin.' + TIP[r.kind ?? 'other'] | transloco }}</p>
            <button class="btn pri big" type="button" [disabled]="busy()" (click)="$event.detail < 2 && mark(r, 'done')">@if (busy()) { {{ 'admin.common.saving' | transloco }} } @else { <ad-icon name="ok" />{{ 'admin.requests.markDone' | transloco }} }</button>
          }
        </div>
      } @else if (one(); as o) { <ad-state [of]="o" /> }
    </ng-template>

    <h1 class="h1" tabindex="-1">{{ title() }}</h1>
    @if (ui.desktop()) {
      <div class="cols"><div class="col"><ng-container [ngTemplateOutlet]="listing" /></div><div><ng-container [ngTemplateOutlet]="detail" /></div></div>
    } @else { <ng-container [ngTemplateOutlet]="id() ? detail : listing" /> }`,
})
export class RequestsPage {
  ui = inject(AdminUi);
  private data = inject(AdminData);
  private api = inject(AdminApi);
  private router = inject(Router);
  private site = inject(SiteService);
  t = inject(AdminText).t;
  KINDS = KINDS;
  TIP = TIP;
  intl = intl;
  when = requestWhen;

  /** From the address: /requests/:id?tab=done&page=1 */
  id = input<string>();
  tab = input<string>();
  page = input(0, { transform: (v: unknown) => Math.max(0, Math.floor(Number(v)) || 0) });
  done = computed(() => this.tab() === 'done');
  place = computed(() => ({ tab: this.done() ? 'done' : null, page: this.page() || null }));

  /** As many rows as fit on the screen: what is around the list, then the height of a row (smaller on short phones, site.css). */
  per = computed(() => {
    const h = this.site.height(), small = !this.ui.desktop() && h <= 820;
    return Math.max(3, Math.min(10, Math.floor(small ? (h - 265) / 87 : (h - 278) / 96)));
  });
  total = computed(() => this.data.waiting.value()?.total);
  busy = signal(false);
  /** A new list for every tab and page, so a slow answer never lands in the wrong one. */
  list = computed(() => {
    const params = { status: this.done() ? 'done' : 'open', page: this.page() + 1, limit: this.per() };
    return new Res(() => this.api.get<Paged<Person>>('/contact', params));
  });
  /** The request picked in the list on a computer; '' is the first one. */
  sel = linkedSignal(() => { this.list(); return this.id() ?? ''; });
  private open = computed(() => (this.ui.desktop() ? this.sel() : this.id() ?? ''));
  private listed = computed(() => { const l = this.list().value()?.data ?? []; return this.open() ? l.find(x => x._id === this.open()) : this.ui.desktop() ? l[0] : undefined; });
  /** The opened request when the list does not have it; null while the list may still bring it. */
  one = computed(() => {
    const id = this.open();
    if (!id || this.listed() || (this.ui.desktop() && ['idle', 'loading'].includes(this.list().status()))) return null;
    return new Res(() => this.api.get<Person>('/contact/' + id));
  });
  r = computed(() => this.listed() ?? this.one()?.value());
  title = computed(() => { const r = this.r(); return this.t(this.ui.desktop() || !this.id() ? 'requests.title' : r ? KINDS[r.kind ?? 'other'][0] : 'requests.one'); });

  constructor() {
    effect(() => { requestsChanged(); if (!this.ui.desktop() && this.id()) return; const l = this.list(); untracked(() => l.load()); });
    effect(() => { requestsChanged(); const o = this.one(); untracked(() => o?.load()); });
    // The last request of the last page is gone: go to the page before
    effect(() => { const v = this.list().value(); if (v && !v.data.length && v.total && this.page()) this.router.navigate([], { queryParams: { page: Math.ceil(v.total / this.per()) - 1 || null }, queryParamsHandling: 'merge', replaceUrl: true }); });
  }

  show(done: boolean) { this.router.navigate(['/admin/requests'], { queryParams: { tab: done ? 'done' : null } }); }

  /** Their own words, without what the site's forms put in front. */
  words(r: Person) { return (r.query ?? '').replace(/^Message to Swamy:\s*/, '').replace(/^Samashrayanam request( · .*)?$/, '').trim(); }
  facts(r: Person) {
    return [['common.mobile', r.mobile], ['common.whatsapp', r.whatsappNumber], ['requests.town', r.postalAddress], ['common.email', r.email], ['requests.askedOn', fmt(dayOf(r.createdAt))]].filter(d => d[1]);
  }

  async mark(r: Person, status: 'open' | 'done') {
    if (this.busy()) return;
    this.busy.set(true);
    const ok = await this.save(r, status);
    this.busy.set(false);
    if (!ok) return;
    this.ui.say(this.t(status === 'done' ? 'requests.markedDone' : 'requests.waitingAgain', { name: r.name }), status === 'done' ? () => this.undo(r) : undefined);
    if (this.id()) {
      // Unless they have gone elsewhere meanwhile
      if (this.router.url.split('?')[0] === '/admin/requests/' + this.id()) this.router.navigate(['/admin/requests'], { queryParams: this.place() });
      return;
    }
    this.sel.set('');
    this.list().value.update(v => v && { ...v, total: v.total - 1, data: v.data.filter(x => x._id !== r._id) });
    setTimeout(() => ((document.getElementById('ad-req') ?? document.querySelector('.nms.ad h1')) as HTMLElement | null)?.focus({ preventScroll: true }));
  }
  private async undo(r: Person) { if (await this.save(r, 'open')) this.ui.say(this.t('requests.waitingAgain', { name: r.name })); }

  /** Tell the server, then let every list and the number in the menu load again. */
  private async save(r: Person, status: 'open' | 'done') {
    try { await this.api.patch('/contact/' + r._id + '/status', { status }); }
    catch (e) { this.ui.say((e as Error).message); return false; }
    this.data.waiting.load();
    requestsChanged.update(n => n + 1);
    return true;
  }
}
