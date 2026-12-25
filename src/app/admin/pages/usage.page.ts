import { Component, computed, inject, input, signal } from '@angular/core';
import { NgTemplateOutlet } from '@angular/common';
import { TranslocoPipe } from '@jsverse/transloco';
import { AdminUi } from '../admin-ui.service';
import { AdminApi } from '../data/admin-api';
import { Res } from '../data/admin-data';
import { AdminText } from '../data/admin-text';
import { monthOf } from '../data/dates';
import { Channel, PageCount, Usage } from '../data/types';
import { StateComponent } from '../ui/state.component';
import { num } from '../../site/data/site';
import { PagerComponent, pageOf } from '../../site/ui/pager.component';
import { SegTabsComponent } from '../../site/ui/seg-tabs.component';

const CHANNELS: Channel[] = ['app', 'phone', 'computer'];
const sum = (by: PageCount) => CHANNELS.reduce((s, c) => s + (by[c] ?? 0), 0);

/** How many devices use the site and app, as charts or as tables. docs/prototypes/usage.html. */
@Component({
  selector: 'ad-usage',
  imports: [NgTemplateOutlet, TranslocoPipe, StateComponent, PagerComponent, SegTabsComponent],
  host: { style: 'display:contents' },
  template: `
    <div class="row sp" style="flex-wrap:nowrap">
      <h1 class="h1" tabindex="-1">{{ 'admin.titles.usage' | transloco }}</h1>
      @if (use.value()?.since) { <button class="btn sec" type="button" style="min-height:44px" (click)="table.set(!table())">{{ (table() ? 'admin.usage.asChart' : 'admin.usage.asTable') | transloco }}</button> }
    </div>
    <ad-state [of]="use">
      @if (use.value(); as u) {
        @if (!u.since) { <div class="card"><b>{{ 'admin.usage.none' | transloco }}</b><p class="sub">{{ 'admin.usage.noneSub' | transloco }}</p></div> }
        @else if (ui.desktop()) {
          <div class="cols">
            <div class="col"><ng-container *ngTemplateOutlet="now" /><ng-container *ngTemplateOutlet="table() ? channels : months" /></div>
            <div class="col">@if (table()) { <ng-container *ngTemplateOutlet="months" /> } @else { <ng-container *ngTemplateOutlet="channels" /> }<ng-container *ngTemplateOutlet="pages" /></div>
          </div>
          <ng-container *ngTemplateOutlet="note" />
        } @else {
          <nm-tabs [names]="[('admin.usage.numbers' | transloco), ('admin.usage.pagesTab' | transloco)]" [sel]="tab()" [label]="('admin.titles.usage' | transloco)" />
          @if (tab()) { <ng-container *ngTemplateOutlet="pages" /><ng-container *ngTemplateOutlet="channels" /> }
          @else { <ng-container *ngTemplateOutlet="now" /><ng-container *ngTemplateOutlet="months" /><ng-container *ngTemplateOutlet="note" /> }
        }

        <ng-template #now>
          <div class="dark">
            <div class="eyebrow"><span>{{ 'admin.usage.thisMonth' | transloco }}</span></div>
            <b class="hero-n">{{ (u.month.devices === 1 ? 'admin.usage.device' : 'admin.usage.devices') | transloco:{ n: u.month.devices } }}</b>
            <p>{{ compared() }}</p>
          </div>
          <div class="g3 trio">
            <div class="card"><b>{{ u.today }}</b><span>{{ 'admin.usage.today' | transloco }}</span></div>
            <div class="card"><b>{{ u.week }}</b><span>{{ (u.weekBefore ? 'admin.usage.weekWas' : 'admin.usage.week') | transloco:{ n: u.weekBefore } }}</span></div>
            <div class="card"><b>{{ u.month.returned || 0 }}</b><span>{{ 'admin.usage.returned' | transloco }}</span></div>
          </div>
          <div class="g2 trio">
            <div class="card"><b>{{ prayed() }}</b><span>{{ 'admin.usage.prayed' | transloco }}</span></div>
            <div class="card"><b>{{ u.app.recent }}</b><span>{{ (u.app.phones === 1 ? 'admin.usage.appPhone' : 'admin.usage.appPhones') | transloco:{ n: u.app.phones } }}</span></div>
          </div>
        </ng-template>

        <ng-template #months>
          <div class="card">
            @if (table()) {
              <h2>{{ 'admin.usage.eachMonth' | transloco }}</h2>
              <table>
                <thead><tr><th scope="col">{{ 'admin.usage.month' | transloco }}</th><th scope="col">{{ 'admin.usage.devicesCol' | transloco }}</th><th scope="col">{{ 'admin.usage.change' | transloco }}</th></tr></thead>
                <tbody>@for (m of monthRows(); track m.id) { <tr><th scope="row">{{ m.name }}</th><td><b>{{ m.n }}</b></td><td>{{ m.change }}</td></tr> }</tbody>
              </table>
              <nm-pager [total]="u.months.length" [per]="perMonth()" [page]="mpage()" param="mpage" [prev]="'admin.usage.newer' | transloco" [next]="'admin.usage.older' | transloco" />
            } @else {
              <div [class]="ui.desktop() ? 'row sp' : ''"><h2>{{ 'admin.usage.eachMonth' | transloco }}</h2><span class="sub" style="display:block" aria-live="polite">{{ shown().long }}: <b style="color:var(--ink)">{{ shown().n }}</b></span></div>
              <div class="plot">
                @for (b of bars(); track b.id) {
                  <button type="button" [class.on]="b.id === shown().id" [attr.aria-pressed]="b.id === shown().id" [attr.aria-label]="b.long + ': ' + b.n" (click)="picked.set(b.id)" (mouseenter)="picked.set(b.id)">
                    <span class="room"><i [style.height.%]="b.pct"></i></span><span>{{ b.short }}</span>
                  </button>
                }
              </div>
            }
          </div>
        </ng-template>

        <ng-template #channels>
          <div class="card">
            <h2>{{ 'admin.usage.how' | transloco }}</h2>
            @if (table()) {
              <table><tbody>@for (c of byChannel(); track c.key) { <tr><th scope="row">{{ 'admin.usage.' + c.key | transloco }}</th><td><b>{{ c.n }}</b></td></tr> }</tbody></table>
            } @else {
              <div class="hb">@for (c of byChannel(); track c.key) { <span>{{ 'admin.usage.' + c.key | transloco }}</span><i [style.width.%]="c.pct"></i><b>{{ c.n }}</b> }</div>
            }
          </div>
        </ng-template>

        <ng-template #pages>
          <div class="card">
            <h2>{{ 'admin.usage.pagesTitle' | transloco }}</h2>
            @if (table()) {
              <table>
                <thead><tr><th scope="col">{{ 'admin.usage.page' | transloco }}</th><th scope="col">{{ 'admin.usage.all' | transloco }}</th>@for (c of CHANNELS; track c) { <th scope="col">{{ 'admin.usage.' + c + 'Short' | transloco }}</th> }</tr></thead>
                <tbody>@for (p of pageRows(); track p.key) { <tr><th scope="row">{{ 'admin.usage.names.' + p.key | transloco }}</th><td><b>{{ p.n }}</b></td>@for (c of CHANNELS; track c) { <td>{{ p.by[c] || 0 }}</td> }</tr> }</tbody>
              </table>
            } @else {
              <div class="hb">@for (p of pageRows(); track p.key) { <span>{{ 'admin.usage.names.' + p.key | transloco }}</span><i [style.width.%]="p.pct"></i><b>{{ p.n }}</b> }</div>
            }
            <nm-pager [total]="allPages().length" [per]="5" [page]="page()" [prev]="'admin.usage.top' | transloco" [next]="'admin.common.next' | transloco" />
          </div>
        </ng-template>

        <ng-template #note><p class="sub">{{ (ui.desktop() ? 'admin.usage.note' : 'admin.usage.noteShort') | transloco:{ total: u.total, fresh: u.new } }}</p></ng-template>
      }
    </ad-state>`,
})
export class UsagePage {
  ui = inject(AdminUi);
  private api = inject(AdminApi);
  private t = inject(AdminText).t;
  CHANNELS = CHANNELS;
  use = new Res(() => this.api.get<Usage>('/visitors/summary'));
  tab = input(0, { transform: num });
  page = input(0, { transform: num });
  mpage = input(0, { transform: num });
  table = signal(false);
  /** The month whose number the chart shows; the latest until one is chosen. */
  picked = signal('');

  constructor() { this.use.load(); }

  /** Against the same days of last month; before there is a last month, when the counting began. */
  compared = computed(() => {
    const u = this.use.value();
    if (!u?.since) return '';
    if (!u.lastMonthSoFar) return this.t('usage.since', { month: monthOf(u.since) });
    const d = u.month.devices - u.lastMonthSoFar;
    return d ? this.t(d > 0 ? 'usage.moreThan' : 'usage.fewerThan', { n: Math.abs(d) }) : this.t('usage.sameAs');
  });
  bars = computed(() => {
    const ms = this.use.value()?.months ?? [], top = Math.max(1, ...ms.map(m => m.devices));
    return ms.map(m => ({ id: m._id, n: m.devices, pct: (m.devices / top) * 100, short: monthOf(m._id, true), long: monthOf(m._id) }));
  });
  shown = computed(() => { const b = this.bars(); return b.find(x => x.id === this.picked()) ?? b[b.length - 1]; });
  perMonth = computed(() => (this.ui.desktop() ? 5 : 3));
  /** Latest first, each against the month before it. */
  monthRows = computed(() => pageOf((this.use.value()?.months ?? []).map((m, i, all) => {
    const d = i ? m.devices - all[i - 1].devices : null;
    return { id: m._id, name: monthOf(m._id), n: m.devices, change: d === null ? '' : d ? this.t(d > 0 ? 'usage.more' : 'usage.fewer', { n: Math.abs(d) }) : this.t('usage.same') };
  }).reverse(), this.perMonth(), this.mpage()));
  byChannel = computed(() => {
    const m = this.use.value()?.month, rows = CHANNELS.map(key => ({ key, n: m?.[key] ?? 0 })), top = Math.max(1, ...rows.map(r => r.n));
    return rows.map(r => ({ ...r, pct: (r.n / top) * 100 }));
  });
  /** Devices that finished Today's prayers this month. */
  prayed = computed(() => sum(this.use.value()?.month.pages?.['prayed'] ?? {}));
  /** This month's pages, most opened first. */
  allPages = computed(() => {
    const rows = Object.entries(this.use.value()?.month.pages ?? {}).filter(([key]) => key !== 'prayed').map(([key, by]: [string, PageCount]) => ({ key, by, n: sum(by) })).sort((a, b) => b.n - a.n);
    return rows.map(r => ({ ...r, pct: (r.n / rows[0].n) * 100 }));
  });
  pageRows = computed(() => pageOf(this.allPages(), 5, this.page()));
}
