import { Component, computed, inject, input } from '@angular/core';
import { NgTemplateOutlet } from '@angular/common';
import { Router, RouterLink } from '@angular/router';
import { SiteService } from '../../site.service';
import { EventType, TYPE } from '../../data/content';
import { IMG, num } from '../../data/site';
import { EventsStore, monthLabel, monthName, todayYmd } from '../../data/events.store';
import { GalleryStore, thumb } from '../../data/media.store';
import { EvRowComponent } from '../../ui/ev-row.component';
import { SegTabsComponent } from '../../ui/seg-tabs.component';
import { IconComponent } from '../../ui/icon.component';
import { PagerComponent, pageOf } from '../../ui/pager.component';

/** Only a fallback, for a month that has no photos yet: a sample picture, not one of that month. */
const FALLBACK = IMG + 'perumal_08.jpg';

/** utsavams() in docs/prototypes/review.html (page key 'cal'; 'past' is tab 2), with events from the backend. */
@Component({
  selector: 'nm-cal-page',
  imports: [RouterLink, NgTemplateOutlet, EvRowComponent, SegTabsComponent, IconComponent, PagerComponent],
  host: { style: 'display:contents' },
  template: `
    <ng-template #state>
      @if (store.status() === 'loading') {<p class="sub">Loading the utsavams…</p>}
      @if (store.status() === 'error') {<p class="sub">The utsavams could not be loaded. Please try again later.</p>}
    </ng-template>
    <ng-template #list>
      <ng-container [ngTemplateOutlet]="state" />
      @if (store.status() === 'ok') {
        <div class="eyebrow"><span>{{ shown().recent ? 'Nothing new is scheduled yet' : 'From today' }}</span><span>{{ shown().recent ? 'Recent' : shown().list.length + ' events' }}</span></div>
        @for (e of listPage(); track e.id) {<nm-ev-row [e]="e" />}
        @if (!shown().recent) {<nm-pager [total]="shown().list.length" [per]="4" [page]="page()" prev="Sooner" next="Later" />}
      }
    </ng-template>
    <ng-template #monthBar>
      <div style="display:flex;align-items:center;justify-content:space-between;gap:8px">
        <button class="btn sec" style="min-height:48px;padding:0 12px" (click)="step(-1)" [attr.aria-label]="'Previous month, ' + label(-1)"><nm-icon name="back" /></button>
        <h2 style="font-size:20px">{{ label(0) }}</h2>
        <button class="btn sec" style="min-height:48px;padding:0 12px" (click)="step(1)" [attr.aria-label]="'Next month, ' + label(1)"><nm-icon name="fwd" /></button>
      </div>
    </ng-template>
    <ng-template #grid>
      <div class="card" style="padding:10px"><div style="display:grid;grid-template-columns:repeat(7,1fr);text-align:center;font-size:15px;color:var(--soft)">@for (x of wk; track x) {<span>{{ x }}</span>}</div><div style="display:grid;grid-template-columns:repeat(7,1fr);gap:2px;margin-top:4px">@for (c of days(); track $index) {@if (!c.x) {<span></span>} @else if (c.e.length) {<a [routerLink]="['/utsavams', c.e[0].id]" [class.today-ring]="c.t" [attr.aria-current]="c.t ? 'date' : null" [attr.aria-label]="c.x + ' ' + monthName(m()) + (c.t ? ', today' : '') + ', ' + names(c.e)" style="border-radius:8px;display:flex;flex-direction:column;align-items:center;justify-content:center;font-size:15px;background:var(--s1);font-weight:600" [style.height.px]="site.desktop() ? 54 : 42">{{ c.x }}<span class="tag" [class]="'t-' + c.e[0].type" style="font-size:0;gap:0"></span></a>} @else if (c.t) {<span class="today-ring" aria-current="date" style="border-radius:8px;display:flex;flex-direction:column;align-items:center;justify-content:center;font-size:15px;" [style.height.px]="site.desktop() ? 54 : 42">{{ c.x }}<span class="sr">today</span></span>} @else {<button tabindex="-1" aria-hidden="true" style="border-radius:8px;display:flex;flex-direction:column;align-items:center;justify-content:center;font-size:15px;" [style.height.px]="site.desktop() ? 54 : 42">{{ c.x }}</button>}}</div></div>
      @if (store.status() === 'ok' && !store.inMonth(m()).length) {
        <div class="today" style="padding:10px 12px"><p style="font-size:16px">No utsavams in {{ monthName(m()) }}{{ m() >= thisMonth ? ' yet' : '' }}.</p><a class="link more" routerLink="/utsavams">See the latest utsavams</a></div>
      } @else {
        <div class="row" style="gap:4px 14px">@for (k of types; track k) {<span class="tag" [class]="'t-' + k">{{ TYPE[k] }}</span>}</div>
      }
    </ng-template>
    <ng-template #past>
      <ng-container [ngTemplateOutlet]="state" />
      @if (store.status() === 'ok') {
        <p class="sub">Each month's utsavams with their photos. Tap a month.</p><div class="g2">@for (p of pastPage(); track p.key) {<a class="card" style="padding:0;overflow:hidden;text-align:left" [routerLink]="'/utsavams/month/' + p.key"><span class="thumb" style="display:block" [style.height.px]="site.desktop() ? 108 : 96"><img [src]="thumb(p.key)" alt=""></span><span style="display:block;padding:6px 10px"><b style="font-weight:600;font-size:15px">{{ monthLabel(p.key) }}</b><span class="x" style="display:block;font-size:15px;color:var(--soft)">{{ store.inMonth(p.key).length }} {{ store.inMonth(p.key).length === 1 ? 'utsavam' : 'utsavams' }}@if (gallery.status() === 'ok') { · {{ photos(p.key) }} {{ photos(p.key) === 1 ? 'photo' : 'photos' }}}</span></span></a>}</div>
        <nm-pager [total]="store.pastMonths().length" [per]="4" [page]="ppage()" param="ppage" prev="Newer" next="Older" />
      }
    </ng-template>

    <h1 class="h1" tabindex="-1">Utsavams</h1>
    @if (site.desktop()) {
      <div class="cols" style="grid-template-columns:1fr 1fr"><div style="display:flex;flex-direction:column;gap:8px;min-height:0"><h2 style="font-size:20px">{{ shown().recent ? 'Recent utsavams' : 'Coming up' }}</h2><ng-container [ngTemplateOutlet]="list" /></div>
        <div style="display:flex;flex-direction:column;gap:8px;min-height:0">
          @if (tab() === 2) {
            <h2 style="font-size:20px">Past utsavams</h2><ng-container [ngTemplateOutlet]="past" /><a class="new" routerLink="/utsavams"><span>This month's calendar</span><b>{{ monthLabel(thisMonth) }} →</b></a>
          } @else {
            <ng-container [ngTemplateOutlet]="monthBar" /><ng-container [ngTemplateOutlet]="grid" /><a class="new" routerLink="/utsavams" [queryParams]="{ tab: 2 }"><span>Past utsavams, with photos</span><b>Month by month →</b></a>
          }
        </div></div>
    } @else {
      <nm-tabs [names]="[shown().recent ? 'Recent' : 'Coming up', 'Calendar', 'Past']" [sel]="tab()" />
      @switch (tab()) {
        @case (1) {<ng-container [ngTemplateOutlet]="monthBar" /><ng-container [ngTemplateOutlet]="grid" />}
        @case (2) {<ng-container [ngTemplateOutlet]="past" />}
        @default {<ng-container [ngTemplateOutlet]="list" />}
      }
    }`,
})
export class UtsavamsPage {
  site = inject(SiteService);
  store = inject(EventsStore);
  gallery = inject(GalleryStore);
  private router = inject(Router);
  tab = input(0, { transform: num });
  page = input(0, { transform: num });
  /** Past months have their own page, as both lists show together on desktop. */
  ppage = input(0, { transform: num });
  /** The calendar month, 'YYYY-MM'; this month when missing. */
  month = input<string | undefined>(undefined);
  TYPE = TYPE;
  monthLabel = monthLabel;
  monthName = monthName;
  types: EventType[] = ['t', 'u', 'o'];
  wk = ['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat'];
  today = todayYmd();
  thisMonth = this.today.slice(0, 7);

  shown = this.store.shown;
  listPage = computed(() => (this.shown().recent ? this.shown().list.slice(0, 4) : pageOf(this.shown().list, 4, this.page())));
  pastPage = computed(() => pageOf(this.store.pastMonths(), 4, this.ppage()));
  m = computed(() => (/^\d{4}-\d{2}$/.test(this.month() || '') ? this.month()! : this.thisMonth));
  days = computed(() => {
    const [y, mo] = this.m().split('-').map(Number);
    const lead = new Date(Date.UTC(y, mo - 1, 1)).getUTCDay();
    const n = new Date(Date.UTC(y, mo, 0)).getUTCDate();
    this.store.all(); // recompute when events arrive
    return [...Array(lead).fill(0), ...Array.from({ length: n }, (_, i) => i + 1)]
      // t: today, ringed and read out as "today".
      .map(x => { const d = `${this.m()}-${String(x).padStart(2, '0')}`; return { x, t: !!x && d === this.today, e: x ? this.store.onDay(d) : [] }; });
  });

  private shift(k: number) {
    const [y, mo] = this.m().split('-').map(Number);
    const d = new Date(Date.UTC(y, mo - 1 + k, 1));
    return `${d.getUTCFullYear()}-${String(d.getUTCMonth() + 1).padStart(2, '0')}`;
  }
  label(k: number) { return monthLabel(this.shift(k)); }
  step(k: number) {
    const key = this.shift(k);
    this.router.navigate([], { queryParams: { month: key === this.thisMonth ? null : key }, queryParamsHandling: 'merge', replaceUrl: true });
  }
  names(e: { name: string }[]) { return e.map(x => x.name).join('; '); }
  /** The month's first album cover, or the sample fallback. */
  thumb(key: string) { const a = this.gallery.inMonth(key)[0]?.a; return a?.images[0] ? thumb(a.images[0]) : FALLBACK; }
  photos(key: string) { return this.gallery.inMonth(key).reduce((n, x) => n + x.a.images.length, 0); }
}
